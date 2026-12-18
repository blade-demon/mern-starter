import { useEffect } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { useDispatch } from "react-redux";
import { fetchUser, type AppDispatch } from "../actions";
import Header from "./Header";
import Landing from "./Landing";
import Dashboard from "./Dashboard";
import SurveyNew from "./Surveys";

const App = () => {
	const dispatch = useDispatch<AppDispatch>();

	useEffect(() => {
		dispatch(fetchUser());
	}, [dispatch]);

	return (
		<div className='min-h-screen bg-stone-50 text-stone-900'>
			<header>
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
};

export default App;
