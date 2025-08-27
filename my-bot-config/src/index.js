import React from 'react';
// import ReactDOM from 'react-dom';
import BotConfig from './botconfig';
import ReactDOM from "react-dom/client";
import "./index.css"


// ReactDOM.render(<BotConfig />, document.getElementById('root'));
// ReactDOM.createRoot(document.getElementById("root")).render(<BotConfig />);

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <React.StrictMode>
    <BotConfig />
  </React.StrictMode>
);