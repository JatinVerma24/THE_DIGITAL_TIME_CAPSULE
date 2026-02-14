async function createCapsule() {
  const message = document.getElementById("message").value;
  const openAtInput = document.getElementById("openAt").value;

  if (!message || !openAtInput) {
    document.getElementById("result").innerHTML = "Please fill in all fields";
    return;
  }

  const openAt = new Date(openAtInput).toISOString();

  try {
    const response = await fetch("/capsule", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message, openAt })
    });

    const data = await response.json();

    if (!response.ok) {
      document.getElementById("result").innerHTML = data.error;
      return;
    }

    document.getElementById("result").innerHTML = "Capsule Created! ID: " + data.id;
    document.getElementById("message").value = "";
    document.getElementById("openAt").value = "";
  } catch (err) {
    document.getElementById("result").innerHTML = err.message;
  }
}

async function openCapsule() {
  const id = document.getElementById("capsuleId").value;

  if (!id) {
    document.getElementById("result").innerHTML = "Please enter a capsule ID";
    return;
  }

  try {
    const response = await fetch(`/capsule/${id}`);
    const data = await response.json();

    if (!response.ok) {
      document.getElementById("result").innerHTML = data.error;
      return;
    }

    document.getElementById("result").innerHTML = "Message: " + data.message;
  } catch (err) {
    document.getElementById("result").innerHTML = err.message;
  }
}
