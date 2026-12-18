export type User = {
	id?: string;
	credits?: number;
	name?: string;
};

export type AuthState = User | false | null;
