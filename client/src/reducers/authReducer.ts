import { FETCH_USER, type FetchUserAction } from "../actions/types";
import type { AuthState } from "../types";
import type { UnknownAction } from "redux";

export default function authReducer(
	state: AuthState = null,
	action: UnknownAction
): AuthState {
	switch (action.type) {
		case FETCH_USER:
			return (action as FetchUserAction).payload || false;
		default:
			return state;
	}
}
