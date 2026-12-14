import { BrowserRouter, Route, Routes } from 'react-router'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<main>Mandalart</main>} />
        <Route path="/login" element={<main>Masuk</main>} />
      </Routes>
    </BrowserRouter>
  )
}
