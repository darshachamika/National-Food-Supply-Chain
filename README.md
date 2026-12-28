<div align="center">

<img src="docs/readme-mark.svg" width="112" alt="LK Supply icon" />

# LK Supply

### From the farm to the order tracker.

A Sri Lankan agricultural marketplace with a shopping basket, order tracking and a workspace for monitoring stock, alerts and reports.

<img alt="React" src="https://img.shields.io/badge/React-059669?style=for-the-badge&amp;logo=react&amp;logoColor=white" />
<img alt="Vite" src="https://img.shields.io/badge/Vite-24334B?style=for-the-badge&amp;logo=vite&amp;logoColor=white" />
<img alt="Axios" src="https://img.shields.io/badge/Axios-3949AB?style=for-the-badge&amp;logo=axios&amp;logoColor=white" />
<img alt="Leaflet" src="https://img.shields.io/badge/Leaflet-6D28D9?style=for-the-badge&amp;logo=leaflet&amp;logoColor=white" />

[Visit site](https://national-food-supply-chain.vercel.app/) · [Walkthrough](#walkthrough) · [Architecture](#architecture) · [Run locally](#run-locally) · [Report an issue](https://github.com/darshachamika/National-Food-Supply-Chain/issues)

</div>

---

## Walkthrough

### Two views of the same supply chain

A shopper wants to know where an order is. An operations user needs to see what is in stock. The frontend gives each a separate starting point.

1. Browse produce at `/market` and review selections at `/basket`.
2. Open `/tracking` to follow an order.
3. Use `/dashboard/stocks`, `/dashboard/alerts` and `/dashboard/reports` for operations.

## Architecture

```mermaid
flowchart TD
    A["Shopper"] --> B["Marketplace and basket"]
    A["Shopper"] --> C["Tracking"]
    D["Staff"] --> E["Operations dashboard"]
    B["Marketplace and basket"] --> F["Axios client"]
    C["Tracking"] --> F["Axios client"]
    E["Operations dashboard"] --> F["Axios client"]
    F["Axios client"] --> G["LK Supply API"]
```

The React app owns navigation and presentation. The separate API handles shared data and authentication.

## Run locally

### Start the frontend

Install a Node.js version compatible with the Vite release in [package.json](package.json). Run these commands from the repository root.

```sh
npm install
npm run dev
```

Open the local address printed by Vite. Start [lksupply-backend](https://github.com/darshachamika/lksupply-backend) separately for data and authentication. The [Axios client](src/api/axios.js) expects `http://localhost:8080/api` in development and a same-origin `/api` route in production.

### Verify the integration

1. Check that the marketplace loads items from the API.
2. Add one item and compare its quantity in the basket.
3. Check that a signed-in user can revisit a permitted dashboard page after a refresh.

If a write fails, check the request to `/auth/csrf` and whether the browser sends the session cookie. Configure the deployed host to forward `/api` requests to the backend before routing other paths to the React app.

### Frontend checks

```sh
npm run lint
npm run build
npm run preview
```

The test script is a placeholder. Use the manual checks above until automated tests are available.
