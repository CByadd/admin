import React, { useEffect, useState } from "react";
import { io } from "socket.io-client";
import * as XLSX from "xlsx";
import { FaUser, FaUserSlash, FaDownload } from "react-icons/fa";
import { FiServer } from "react-icons/fi";
import { LuServerOff } from "react-icons/lu";

const socket = io("https://backend-server-1-xws8.onrender.com");

function App() {
  const [scores, setScores] = useState([]);
  const [intervalId, setIntervalId] = useState(null);
  const [isLoginEnabled, setIsLoginEnabled] = useState(true);

  useEffect(() => {
    socket.on("connect", () => {
      console.log("Socket.IO Client Connected");
    });

    socket.on("score", (data) => {
      console.log("Received message:", data);
      if (data.type === "score") {
        setScores((prevScores) => [
          ...prevScores,
          {
            appname: data.appName,
            name: data.name,
            std: data.std,
            score: data.value,
          },
        ]);
        // Emit a score confirmation back to the client
        socket.emit("scoreConfirmation", data);
      }
    });

    socket.on("disconnect", () => {
      console.log("Socket.IO Client Disconnected");
    });

    fetch("https://backend-server-1-xws8.onrender.com/login-status")
      .then((response) => response.json())
      .then((data) => setIsLoginEnabled(data.isLoginEnabled))
      .catch((error) => console.error("Error fetching login status:", error));

    return () => {
      socket.off("score");
      socket.off("disconnect");
      if (intervalId) {
        clearInterval(intervalId);
      }
    };
  }, [intervalId]);

  const downloadScores = () => {
    const worksheet = XLSX.utils.json_to_sheet(scores);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Scores");
    XLSX.writeFile(workbook, "Marks.xlsx");
  };

  const toggleKeepAlive = () => {
    if (intervalId) {
      clearInterval(intervalId);
      setIntervalId(null);
    } else {
      const id = setInterval(() => {
        fetch("https://backend-server-1-xws8.onrender.com/keep-alive")
          .then((response) => response.text())
          .then((data) => console.log("Server response:", data))
          .catch((error) => console.error("Error:", error));
      }, 15000); // Sends a request every 15 seconds
      setIntervalId(id);
    }
  };

  const toggleLoginStatus = () => {
    fetch("https://backend-server-1-xws8.onrender.com/toggle-login", {
      method: "POST",
    })
      .then((response) => response.json())
      .then((data) => setIsLoginEnabled(data.isLoginEnabled))
      .catch((error) => console.error("Error toggling login status:", error));
  };

  return (
    <div className="maincontainer">
      <div className="navbar">
        <h1>12th Physics Admin App</h1>
        <span>
          <button className="download-button" onClick={downloadScores}>
            <FaDownload className="download-icon" />
            <p>Download Marks </p>
            <img src="/excel.png" alt="excel" />
          </button>
          <button
            className={`keep-alive-button ${intervalId ? "active" : "inactive"}`}
            onClick={toggleKeepAlive}
          >
            {intervalId ? (
              <>
                <FiServer className="keep-alive-icon" />
                <p>Server Started</p>
              </>
            ) : (
              <>
                <LuServerOff className="keep-alive-icon" />
                <p>Server is Down</p>
              </>
            )}
          </button>
          <button
            className={`login-status-button ${isLoginEnabled ? "enabled" : "disabled"}`}
            onClick={toggleLoginStatus}
          >
            {isLoginEnabled ? (
              <FaUser className="login-status-icon" />
            ) : (
              <FaUserSlash className="login-status-icon" />
            )}
            <div className="login-status-subtext">
              <p>{isLoginEnabled ? "Login Enabled" : "Login Disabled"}</p>
            </div>
          </button>
        </span>
      </div>
      
      <p  className="tdeatails"><span>Total Marks Registered:</span> <span className="tscore"> {scores.length}</span></p>
    

      <ul className="score-container">
        {scores.map((score, index) => (
          <li key={index} className="detailsbox">
            <h4>{score.appname}</h4>
            <p className="name-box">
              {score.name} <span>{score.std}</span>
            </p>
            <p className="mark">
              <a>{score.score}</a> /15
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default App;
