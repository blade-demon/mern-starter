import React from "react";
import { createRoot } from "react-dom/client";
import { createStore, applyMiddleware } from "redux";
import { Provider } from "react-redux";
import { thunk } from "redux-thunk";
import reducers from "./reducers";

import "materialize-css/dist/css/materialize.min.css";
import "./index.css";
import App from "./components/App";

const store = createStore(reducers, {}, applyMiddleware(thunk));

createRoot(document.getElementById("root")).render(
	<Provider store={store}>
		<App />
	</Provider>
);
