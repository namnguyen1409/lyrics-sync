import { BrowserRouter, Route, Routes } from 'react-router-dom'
import HomePage from './pages/HomePage'
import NewProjectPage from './pages/NewProjectV2'
import SyncPage from './pages/SyncPage'
import ProjectListPage from './pages/ProjectList'
import RootLayout from './layout/Layout'

function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* Layout cha */}
        <Route path="/" element={<RootLayout />}>

          {/* Các page con */}
          <Route index element={<HomePage />} />
          <Route path="new" element={<NewProjectPage />} />
          <Route path="sync/:projectId" element={<SyncPage />} />
          <Route path="projects" element={<ProjectListPage />} />

        </Route>

      </Routes>
    </BrowserRouter>
  )
}

export default App
