import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Home } from './pages/Home';
import { Join } from './pages/Join';
import { Session } from './pages/Session';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/join/:code" element={<Join />} />
        <Route path="/session/:code" element={<Session />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
