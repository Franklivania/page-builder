const USER_ID_KEY = 'page-builder:userId';

export function getUserId(): string {
  let userId = localStorage.getItem(USER_ID_KEY);
  
  if (!userId) {
    userId = crypto.randomUUID();
    localStorage.setItem(USER_ID_KEY, userId);
  }
  
  return userId;
}

export function hasUserId(): boolean {
  return localStorage.getItem(USER_ID_KEY) !== null;
}

