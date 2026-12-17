import React, { Component } from "react";
import { connect } from "react-redux";
import StripeCheckout from "react-stripe-checkout";
import { handleToken } from "../actions";
class Payments extends Component {
	render() {
		return (
			<StripeCheckout
				name='Emaily'
				description='$5 for 5 credits'
				amount={500}
				token={token => this.props.handleToken(token)}
				stripeKey={import.meta.env.VITE_STRIPE_KEY}>
				<button className='btn'>Add Credits</button>
			</StripeCheckout>
		);
	}
}

export default connect(
	null,
	{ handleToken }
)(Payments);
