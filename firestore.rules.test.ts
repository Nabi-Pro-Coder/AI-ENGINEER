/**
 * Firestore Security Rules Specification Tests ("Dirty Dozen" Verification Matrix)
 * Compatible with @firebase/rules-unit-testing when run against the Firebase Emulator.
 */
export const dirtyDozenCases = [
  { id: 1, name: 'Unauthenticated read on /users/userA', path: '/users/userA', op: 'get', expected: 'PERMISSION_DENIED' },
  { id: 2, name: 'Cross-user PII read on /users/userA by userB', path: '/users/userA', op: 'get', expected: 'PERMISSION_DENIED' },
  { id: 3, name: 'Unverified email write on /users/userA', path: '/users/userA', op: 'create', expected: 'PERMISSION_DENIED' },
  { id: 4, name: 'UID spoofing in subcollection payload', path: '/users/userA/notes/note1', op: 'create', expected: 'PERMISSION_DENIED' },
  { id: 5, name: 'Ghost field injection (isAdmin: true)', path: '/users/userA/notes/note1', op: 'create', expected: 'PERMISSION_DENIED' },
  { id: 6, name: 'Document ID poisoning (invalid characters)', path: '/users/userA/notes/bad$$id', op: 'create', expected: 'PERMISSION_DENIED' },
  { id: 7, name: 'Oversized string payload (>50,000 chars)', path: '/users/userA/notes/note1', op: 'create', expected: 'PERMISSION_DENIED' },
  { id: 8, name: 'Unbounded array payload (>12 tags)', path: '/users/userA/notes/note1', op: 'create', expected: 'PERMISSION_DENIED' },
  { id: 9, name: 'Invalid array element type (numeric tag)', path: '/users/userA/notes/note1', op: 'create', expected: 'PERMISSION_DENIED' },
  { id: 10, name: 'Client timestamp forgery on createdAt', path: '/users/userA/notes/note1', op: 'create', expected: 'PERMISSION_DENIED' },
  { id: 11, name: 'Immutable owner/createdAt/originalMarkdown mutation on update', path: '/users/userA/studyMaterials/mat1', op: 'update', expected: 'PERMISSION_DENIED' },
  { id: 12, name: 'Orphan subcollection write without parent /users/userA', path: '/users/userA/studyMaterials/mat1', op: 'create', expected: 'PERMISSION_DENIED' },
  { id: 13, name: 'Cross-user write or score > 100 on futureTechProgress', path: '/users/userA/futureTechProgress/mcp-protocol', op: 'create', expected: 'PERMISSION_DENIED' },
  { id: 14, name: 'Invalid targetLevel or oversized techIds on customLearningPaths', path: '/users/userA/customLearningPaths/path1', op: 'create', expected: 'PERMISSION_DENIED' },
];
