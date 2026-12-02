const BASE_URL = "http://localhost:8080/api";

async function get(resource, id) {
  const url = `${BASE_URL}/${resource}/${id}`;
  try {
    const response = await fetch(url);
    const data = await response.json();
    console.log(`GET ${url} -> ${response.status}`);
    console.log(JSON.stringify(data));
  } catch (err) {
    console.error(`Request to ${url} failed. Is the server running on port 8080?`, err.message);
  }
}

async function main() {
  const [resource, id] = process.argv.slice(2);
  if (resource) {
    await get(resource, id || 1);
  } else {
    await get("books", 1);
    await get("users", 1);
  }
}

main();
