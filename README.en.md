# Elçi

<p align="right"><a href="./README.md">Türkçe</a> | <a href="./README.en.md">English</a></p>

<div align="center">
  <p><strong>An open, streamlined workspace for your API work.</strong><br>Send HTTP, GraphQL, and gRPC requests; manage collections, environments, and responses in one place.</p>
  <p><code>Open source</code> &nbsp;·&nbsp; <code>MIT</code> &nbsp;·&nbsp; <code>Web · macOS · Windows</code></p>
  <p><a href="#screenshots">Explore the product ↓</a> &nbsp;·&nbsp; <a href="#quick-start">Run the demo →</a></p>
</div>

<h2 id="screenshots">Explore the screens</h2>

Take a look at Elçi for your everyday API workflow, from request to response.

<table>
  <tr>
    <td width="50%" valign="top">
      <a href="./assets/screens/request-en.webp"><img src="./assets/screens/request-en.webp" alt="Elçi request workspace for creating HTTP requests and inspecting responses" width="100%"></a><br>
      <strong>01 · Request workspace</strong><br>
      <sub>Build and send a request, then inspect its response in the same place.</sub>
    </td>
    <td width="50%" valign="top">
      <a href="./assets/screens/collections-en.webp"><img src="./assets/screens/collections-en.webp" alt="Elçi collection tree with saved API requests" width="100%"></a><br>
      <strong>02 · Collections</strong><br>
      <sub>Organize requests by project and quickly find the one you need.</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <a href="./assets/screens/environment-en.webp"><img src="./assets/screens/environment-en.webp" alt="Elçi environment variables management screen" width="100%"></a><br>
      <strong>03 · Environment variables</strong><br>
      <sub>Manage local values and reuse them across your requests.</sub>
    </td>
    <td width="50%" valign="top">
      <a href="./assets/screens/tests-en.webp"><img src="./assets/screens/tests-en.webp" alt="Elçi API response validation tests" width="100%"></a><br>
      <strong>04 · Response tests</strong><br>
      <sub>Run response assertions and see the results alongside the request.</sub>
    </td>
  </tr>
</table>

<p align="center"><sub>Start with this selection; the visual tour on the landing page covers 17 features in both English and Turkish.</sub></p>

<h2 id="quick-start">Quick start</h2>

This repository contains a standalone static landing page and interactive demo that require no build step. Run it locally without installing Node.js or npm:

```sh
python3 -m http.server 5174 --bind 127.0.0.1
```

Then open `http://localhost:5174/`. Select **Try the demo** to open the live demo on the page; no separate application server is needed.

### Run with Docker

For the first run, build the image and start the container from the `elci-webpage` directory:

```sh
docker build -t elci-webpage:local .
docker run -d --name elci-webpage -p 127.0.0.1:5175:80 elci-webpage:local
```

Open the [landing page](http://localhost:5175/) or the [interactive demo](http://localhost:5175/elci-demo.html).

Once the container exists, use `docker stop elci-webpage` to stop it and `docker start elci-webpage` to start it again.

### About the demo

The demo uses real Elçi client components and styles. The `Dispatch API` collection includes examples for querying, listing, creating, updating, and deleting deliveries; sending requests and running response tests work. Responses from `https://dispatch.example/v1/deliveries` are generated from local sample data, and no requests are sent to external services. Requests, environments, and history are kept in temporary memory; **Reset demo** starts a clean session.

### For developers

The gallery dynamically presents 17 features from the configuration in `src/data/screenshots.js`. English and Turkish screenshots are local WebP files in `assets/screens/`. Fonts, brand assets, and icons are also local; their licenses are in `assets/fonts/` and `assets/licenses/`.

To rebuild the demo bundle from a new Elçi release, you need a checkout of the Elçi source repository with dependencies installed using `npm ci`:

```sh
node demo-src/build.mjs /path/to/posman/elci
```

The generated files in `assets/demo/` are distributed with the static site. The build runs in a temporary directory, does not modify the Elçi source, and does not include source maps. Third-party licenses are listed in `assets/demo/licenses.md`.