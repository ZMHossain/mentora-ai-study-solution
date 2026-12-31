import "dotenv/config";

// This value used to be the built-in fallback and is public in the repository's
// history, so anyone could sign a valid login with it.
const PUBLIC_DEFAULT = "mentora_secret_key_123";

const secret = process.env.JWT_SECRET?.trim();

if (!secret || secret === PUBLIC_DEFAULT) {
  const problem = secret
    ? "JWT_SECRET is set to the old public default"
    : "JWT_SECRET is not set";
  console.error(
    `${problem}, so the server will not start. Set it to a long random value in server/.env (see server/.env.example).`,
  );
  process.exit(1);
}

export const JWT_SECRET = secret;
