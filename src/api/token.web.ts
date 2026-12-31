// Used only when the app is opened in a browser to check screens. A browser has no secure storage.
const key = 'refreshToken';
export const readToken = async () => sessionStorage.getItem(key);
export const saveToken = async (token: string) => sessionStorage.setItem(key, token);
export const deleteToken = async () => sessionStorage.removeItem(key);
