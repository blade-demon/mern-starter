import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Provider } from "react-redux";

import "./index.css";
import App from "./components/App";
import { store } from "./store";

const root = document.getElementById("root");
if (!root) {
	throw new Error("Root element #root is missing");
}

createRoot(root).render(
	<StrictMode>
		<Provider store={store}>
			<App />
		</Provider>
	</StrictMode>
);
