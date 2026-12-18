import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import type { RootState } from "../reducers";
import type { AuthState } from "../types";
import Payments from "./Payments";

const linkClass =
	"rounded-full border border-stone-700 px-3 py-1.5 text-sm hover:bg-stone-800";

function renderContent(auth: AuthState): ReactNode {
	switch (auth) {
		case null:
			return null;
		case false:
			return [
				<li key='github'>
					<a className={linkClass} href='/auth/github'>
						Login With Github
					</a>
				</li>,
				<li key='google'>
					<a className={linkClass} href='/auth/google'>
						Login With Google
					</a>
				</li>
			];
		default:
			return [
				<li key='1'>
					<Payments />
				</li>,
				<li key='3' className='text-sm text-stone-300'>
					Credits: {auth.credits || 0}
				</li>,
				<li key='2'>
					<a className={linkClass} href='/api/logout'>
						Logout
					</a>
				</li>
			];
	}
}

const Header = () => {
	const auth = useSelector((state: RootState) => state.auth);

	return (
		<nav className='flex items-center justify-between bg-stone-950 px-6 py-4 text-stone-50'>
			<Link to={auth ? "/surveys" : "/"} className='text-xl font-semibold tracking-tight'>
				Emaily
			</Link>
			<ul className='flex items-center gap-3'>{renderContent(auth)}</ul>
		</nav>
	);
};

export default Header;
