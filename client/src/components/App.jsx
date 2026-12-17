import React, { Component } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { connect } from "react-redux";
import * as actions from "../actions";

import Header from "./Header";
import Landing from "./Landing";
import Dashboard from "./Dashboard";
import SurveyNew from "./Surveys";

class App extends Component {
	componentDidMount() {
		this.props.fetchUser();
	}

	render() {
		return (
			<div className='App'>
				<header className='App-header'>
					<BrowserRouter>
						<div>
							<Header />
							<Routes>
								<Route path='/' element={<Landing />} />
								<Route path='/surveys' element={<Dashboard />} />
								<Route path='/surveys/new' element={<SurveyNew />} />
							</Routes>
						</div>
					</BrowserRouter>
				</header>
			</div>
		);
	}
}

export default connect(
	null,
	actions
)(App);
