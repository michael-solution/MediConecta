import { getCurrentUser } from "@/lib/auth";
import { NavbarClient } from "./navbar-client";

export async function Navbar() {
  const user = await getCurrentUser();

  return (
    <NavbarClient
      user={user ? { name: user.name, role: user.role, avatarUrl: user.avatarUrl } : null}
    />
  );
}
