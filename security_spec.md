# Security Specification — AI Engineer Academy

## 1. Data Invariants
1. Every user document and subcollection under `/users/{userId}` belongs strictly to the authenticated, email-verified user whose `request.auth.uid == userId`.
2. No subcollection record (`learnerMemory`, `lessonProgress`, `notes`, `studyMaterials`, `bookmarks`, `quizAttempts`, `practiceAttempts`, `projects`, `aiConversations`, `messages`, `revisionQueue`, `studySessions`, `resourceStatus`, `paperAnalyses`, `debugSessions`, `interviewSessions`, `futureTechProgress`, `customLearningPaths`) can be created unless the parent `/users/{userId}` profile exists (Master Gate), except `/users/{userId}` itself on initial sign-in.
3. All `userId` / `uid` fields in incoming payloads must strictly equal `request.auth.uid` on create and remain immutable on update.
4. All document IDs (`userId`, `lessonId`, `noteId`, `materialId`, `techId`, `pathId`, etc.) must satisfy `^[a-zA-Z0-9_-]+$` and length `<= 128`.
5. All strings and arrays have bounded `.size()` checks to prevent resource exhaustion / Denial of Wallet (`notes.content <= 50000`, `studyMaterials.contentMarkdown <= 120000`, `futureTechProgress.notes <= 4000`, `customLearningPaths.techIds <= 40`).
6. All `createdAt` / `updatedAt` timestamps on write must equal `request.time` (server timestamps).
7. `quizAttempts` are immutable audit records once created (no client updates allowed; only owner read/create/delete).
8. `studyMaterials.originalMarkdown` is immutable after creation so original AI output cannot be overwritten silently.
9. `futureTechProgress.bestAssessmentScore` is bounded `[0, 100]` and `techId` matches the path variable cleanly.
10. `customLearningPaths` enforces bounded `techIds`/`completedTechIds`, immutable `userId`/`createdAt`, and allowlisted `targetLevel`.

## 2. The "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. **Unauthenticated read on `/users/userA`**: `{ auth: null }` -> `get /users/userA` -> DENIED.
2. **Cross-user PII read**: `{ auth: { uid: "userB", email_verified: true } }` -> `get /users/userA` -> DENIED.
3. **Unverified email write**: `{ auth: { uid: "userA", email_verified: false } }` -> `set /users/userA` -> DENIED.
4. **UID Spoofing on create**: `{ auth: { uid: "userA", email_verified: true } }` -> `create /users/userA/notes/n1` with `{ userId: "userB", ... }` -> DENIED.
5. **Shadow / Ghost Field Injection**: `create /users/userA/studyMaterials/m1` with extra `{ isAdmin: true }` -> DENIED (`hasOnly` check).
6. **Document ID Poisoning**: `create /users/userA/notes/invalid$$id` or 200-char ID -> DENIED (`isValidId`).
7. **Oversized String Payload (Denial of Wallet)**: `create /users/userA/notes/n1` with 60,000-char `content` -> DENIED (`size() <= 50000`).
8. **Unbounded Array Payload**: `create /users/userA/notes/n1` with 50 items in `tags` -> DENIED (`size() <= 12`).
9. **Wrong Element Type in Array**: `create /users/userA/notes/n1` with `tags: [123]` -> DENIED (`tags[0] is string`).
10. **Client Timestamp Forgery**: `create /users/userA/notes/n1` with `createdAt: "2020-01-01"` instead of `request.time` -> DENIED.
11. **Immutable Owner / Original Material Mutation**: `update /users/userA/studyMaterials/m1` changing `userId`, `createdAt`, or `originalMarkdown` -> DENIED.
12. **Subcollection Orphan Write**: `create /users/userA/studyMaterials/m1` when `/users/userA` does not exist -> DENIED (Master Gate `exists()`).
13. **Custom Learning Path Tampering**: `create /users/userA/customLearningPaths/p1` with `targetLevel: "Invalid"` or `techIds.size() > 40` -> DENIED.
