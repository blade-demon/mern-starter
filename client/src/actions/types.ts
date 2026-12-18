export const FETCH_USER = "fetch_user";

export type FetchUserAction = {
	type: typeof FETCH_USER;
	payload: import("../types").User | false | "" | null;
};
