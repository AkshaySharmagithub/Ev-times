export async function getPosts() {
  try {
    const res = await fetch("/api/admin/fetchPosts", {
      method: "GET",
      credentials: "include",
      cache: "no-store",
    });

    if (!res.ok) {
      throw new Error(`Failed to fetch posts: ${res.status}`);
    }

    const data = await res.json();

    console.log("✅ API RESPONSE:", data);

    if (Array.isArray(data)) return data;
    if (Array.isArray(data.posts)) return data.posts;

    return [];
  } catch (error) {
    console.log("❌ ERROR:", error);
    return [];
  }
}