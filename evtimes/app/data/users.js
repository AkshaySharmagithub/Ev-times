export async function getUsers() {
  const res = await fetch("/api/admin/fetchUsers", {
    method: "GET",
    credentials: "include",
    cache: "no-store",
  });

  const data = await res.json();

  console.log("API DATA 👉", data);

  if (!res.ok) {
    throw new Error(data?.error || data?.message || "Failed ❌");
  }

  if (Array.isArray(data?.users)) return data.users;
  if (Array.isArray(data)) return data;

  return [];
}