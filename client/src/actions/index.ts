import axios from "axios";
import type { ThunkAction, ThunkDispatch } from "redux-thunk";
import type { UnknownAction } from "redux";
import { FETCH_USER } from "./types";
import type { RootState } from "../reducers";
import type { User } from "../types";

export type AppDispatch = ThunkDispatch<RootState, undefined, UnknownAction>;

export type AppThunk<ReturnType = Promise<void>> = ThunkAction<
	ReturnType,
	RootState,
	undefined,
	UnknownAction
>;

export const fetchUser = (): AppThunk => async dispatch => {
	const res = await axios.get<User | "">("/api/current_user");
	dispatch({
		type: FETCH_USER,
		payload: res.data || false
	});
};

export const createCheckoutSession = async (): Promise<string> => {
	const res = await axios.post<{ url: string }>("/api/stripe");
	return res.data.url;
};

export const confirmCheckoutSession =
	(sessionId: string): AppThunk =>
	async dispatch => {
		const res = await axios.post<User>("/api/stripe/confirm", { sessionId });
		dispatch({ type: FETCH_USER, payload: res.data });
	};
