export function generateToken(length: number): string {
  const chars =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  let token = "";
  for (let i = 0; i < length; i++) {
    token += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return token;
}

export function getInitials(name: string): string {
  const [firstName, lastName] = name.split(" ");
  const initials = lastName
    ? firstName.charAt(0) + lastName?.charAt(0)
    : firstName.charAt(0);
  return initials;
}
