import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useDispatch } from "react-redux";
import axios from "axios";
import { confirmCheckoutSession, type AppDispatch } from "../actions";

const Dashboard = () => {
	const dispatch = useDispatch<AppDispatch>();
	const [searchParams, setSearchParams] = useSearchParams();
	const [statusMessage, setStatusMessage] = useState<string | null>(null);
	const handledSessionRef = useRef<string | null>(null);

	const sessionId = searchParams.get("session_id");

	useEffect(() => {
		if (!sessionId || handledSessionRef.current === sessionId) {
			return;
		}
		handledSessionRef.current = sessionId;

		void (async () => {
			try {
				await dispatch(confirmCheckoutSession(sessionId));
				setStatusMessage("Added 5 credits to your account.");
			} catch (error) {
				const message =
					axios.isAxiosError<{ error?: string }>(error) &&
					error.response?.data?.error
						? error.response.data.error
						: "Unable to confirm checkout session.";
				setStatusMessage(message);
			} finally {
				const next = new URLSearchParams(searchParams);
				next.delete("session_id");
				setSearchParams(next, { replace: true });
			}
		})();
	}, [dispatch, searchParams, sessionId, setSearchParams]);

	return (
		<main className='mx-auto max-w-2xl px-6 py-12'>
			{statusMessage ? (
				<p
					role='status'
					aria-live='polite'
					className='mb-6 rounded-lg border border-stone-200 bg-white px-4 py-3 text-sm text-stone-800'>
					{statusMessage}
				</p>
			) : null}
			<Link
				to='/surveys/new'
				aria-label='New survey'
				className='fixed bottom-8 right-8 flex h-14 w-14 items-center justify-center rounded-full bg-rose-700 text-3xl leading-none text-white shadow-lg hover:bg-rose-800'>
				+
			</Link>
		</main>
	);
};

export default Dashboard;
