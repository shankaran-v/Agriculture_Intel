export async function predictDisease(image: File) {
  const formData = new FormData();
  formData.append("image", image);

  try {
    const res = await fetch("http://127.0.0.1:5000/predict", {
      method: "POST",
      body: formData,
    });

    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      throw new Error(
        errorData.error || `Backend error: ${res.status} ${res.statusText}`
      );
    }

    return res.json();
  } catch (err) {
    if (err instanceof TypeError && err.message.includes("Failed to fetch")) {
      throw new Error(
        "Cannot connect to the backend. Make sure the Flask server is running on http://127.0.0.1:5000"
      );
    }
    throw err;
  }
}

export async function chatWithBot(message: string) {
  const res = await fetch("http://127.0.0.1:5000/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message }),
  });

  return res.json();
}
