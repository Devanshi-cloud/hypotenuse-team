"use client"

import { useState, useEffect } from "react"
import { Link } from "react-router-dom"
import Navbar from "../../components/Navbar"
import TaskCard from "../../components/TaskCard"
import axiosInstance from "../../utils/axiosInstance"
import { API_PATHS } from "../../utils/apiPaths"
import { useAuth } from "../../context/auth-context"

const MyTasks = () => {
  const { user } = useAuth()
  const [tasks, setTasks] = useState([])
  const [filteredTasks, setFilteredTasks] = useState([])
  const [filter, setFilter] = useState("All")
  const [query, setQuery] = useState("")
  const [sortBy, setSortBy] = useState("dueDateAsc")
  const [startDate, setStartDate] = useState("")
  const [endDate, setEndDate] = useState("")
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (user?._id) {
      fetchTasks()
    }
  }, [user?._id])

  useEffect(() => {
    const normalizedQuery = query.trim().toLowerCase()
    let nextTasks = [...tasks]
    if (filter !== "All") {
      nextTasks = nextTasks.filter((task) => task.status === filter)
    }
    if (normalizedQuery) {
      nextTasks = nextTasks.filter(
        (task) =>
          task.title.toLowerCase().includes(normalizedQuery) ||
          (task.description || "").toLowerCase().includes(normalizedQuery),
      )
    }
    if (startDate) {
      const start = new Date(startDate)
      nextTasks = nextTasks.filter((task) => new Date(task.dueDate) >= start)
    }
    if (endDate) {
      const end = new Date(endDate)
      end.setHours(23, 59, 59, 999)
      nextTasks = nextTasks.filter((task) => new Date(task.dueDate) <= end)
    }

    nextTasks.sort((a, b) => {
      if (sortBy === "dueDateAsc") return new Date(a.dueDate) - new Date(b.dueDate)
      if (sortBy === "dueDateDesc") return new Date(b.dueDate) - new Date(a.dueDate)
      if (sortBy === "createdAtDesc") return new Date(b.createdAt) - new Date(a.createdAt)
      return a.title.localeCompare(b.title)
    })
    setFilteredTasks(nextTasks)
  }, [filter, tasks, query, sortBy, startDate, endDate])

  const fetchTasks = async () => {
    try {
      const response = await axiosInstance.get(API_PATHS.GET_TASKS)
      const myTasks = (response.data.tasks || []).filter((task) =>
        (task.assignedTo || []).some((assignee) => (assignee._id || assignee).toString() === user?._id),
      )
      setTasks(myTasks)
      setFilteredTasks(myTasks)
    } catch (error) {
      console.error("Error fetching tasks:", error)
    } finally {
      setLoading(false)
    }
  }

  const filterOptions = [
    { label: "All", value: "All" },
    { label: "Pending", value: "Pending" },
    { label: "In Progress", value: "In Progress" },
    { label: "Completed", value: "Completed" },
  ]

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="container">
          <p>Loading tasks...</p>
        </div>
      </>
    )
  }

  return (
    <>
      <Navbar />
      <div className="container">
        <div style={{ display: "flex", justifyContent: "space-between", gap: "1rem", alignItems: "center", marginBottom: "2rem", flexWrap: "wrap" }}>
          <h1 style={{ fontSize: "2rem", fontWeight: "700", color: "var(--text)" }}>My Tasks</h1>
          <Link to="/tasks/create" className="btn btn-primary">
            Add Task
          </Link>
        </div>

        {/* Filter Tabs */}
        <div style={{ display: "flex", gap: "1rem", marginBottom: "2rem", flexWrap: "wrap" }}>
          {filterOptions.map((option) => (
            <button
              key={option.value}
              onClick={() => setFilter(option.value)}
              className="btn"
              style={{
                backgroundColor: filter === option.value ? "var(--primary)" : "white",
                color: filter === option.value ? "white" : "var(--text)",
                border: "1px solid var(--border)",
              }}
            >
              {option.label}
            </button>
          ))}
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr", gap: "1rem", marginBottom: "2rem" }}>
          <input
            className="input"
            placeholder="Search by title or description"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <select className="input" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
            <option value="dueDateAsc">Due date (earliest)</option>
            <option value="dueDateDesc">Due date (latest)</option>
            <option value="createdAtDesc">Newest created</option>
            <option value="titleAsc">Title (A-Z)</option>
          </select>
          <input className="input" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
          <input className="input" type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
        </div>

        {/* Tasks Grid */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: "1.5rem" }}>
          {filteredTasks.length > 0 ? (
            filteredTasks.map((task) => <TaskCard key={task._id} task={task} />)
          ) : (
            <p style={{ color: "var(--text-light)", gridColumn: "1 / -1", textAlign: "center", padding: "2rem" }}>
              No tasks found
            </p>
          )}
        </div>
      </div>
    </>
  )
}

export default MyTasks
