# `POST /api/labs/{labId}/unpublish`

Takes a lab's published grades back, for example after a TA finds a grading mistake. Students
stop seeing the grades until the lab is published again.

## Who may call it

| Caller | Result |
|---|---|
| no token, or a token we do not know | `401` |
| a TA on the staff of the lab's class, or an admin | allowed |
| a student enrolled in the lab's class | `403`: they know this lab exists |
| anyone else, including a TA of another class | `404`: same body as a lab that does not exist |

A refused call changes **nothing**: after any `4xx`, `published_at` is what it was before.

## Request

No body. The lab comes from the path.

## Response

`200 OK`, `application/json`:

```json
{ "lab": 2, "publishedAt": null }
```

## Rules

- **Only a published lab can be unpublished.** On a lab that is not published the response is
  `409` with type `.../not-published`, and nothing changes.

## Errors

Every error is problem details (RFC 9457), `application/problem+json`, with `type`, `title`
and `status`.
