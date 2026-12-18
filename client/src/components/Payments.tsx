import { useState } from "react";
import axios from "axios";
import { createCheckoutSession } from "../actions";

const Payments = () => {
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [errorMessage, setErrorMessage] = useState<string | null>(null);

	const handleCheckout = async () => {
		if (isSubmitting) {
			return;
		}
		setIsSubmitting(true);
		setErrorMessage(null);

		try {
			const checkoutUrl = await createCheckoutSession();
			window.location.assign(checkoutUrl);
		} catch (error) {
			const serverError =
				axios.isAxiosError<{ error?: string }>(error) && error.response?.data?.error
					? error.response.data.error
					: "Unable to start checkout";
			setErrorMessage(serverError);
			setIsSubmitting(false);
		}
	};

	return (
		<div className='flex items-center gap-2'>
			<button
				type='button'
				disabled={isSubmitting}
				onClick={() => {
					void handleCheckout();
				}}
				className='rounded-full bg-amber-300 px-3 py-1.5 text-sm font-medium text-stone-950 hover:bg-amber-200 disabled:cursor-not-allowed disabled:opacity-60'>
				{isSubmitting ? "Redirecting…" : "Add Credits ($5)"}
			</button>
			{errorMessage ? (
				<span role='status' aria-live='polite' className='text-xs text-rose-300'>
					{errorMessage}
				</span>
			) : null}
		</div>
	);
};

export default Payments;
