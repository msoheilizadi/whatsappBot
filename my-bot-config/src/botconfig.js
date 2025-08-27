import React, { useState } from "react";

export default function BotConfig() {
  const [message, setInputValue] = useState("");
  const [triggerWord, setTriggerWord] = useState("");
  const [excelFile, setExcelFile] = useState(null);

  const handleFileUpload = (event) => {
    setExcelFile(event.target.files[0]);
  };

  const sendConfig = async () => {
    const formData = new FormData();

    formData.append("message", message);
    formData.append("triggerWord", triggerWord);
    formData.append("excelFile", excelFile);

    const response = await fetch("http://localhost:5000/api/config", {
      method: "POST",
      body: formData,
    });
    
    const result = await response.json();
    alert(result.message);
  };

  
  return (
    <div className="p-6 bg-gray-100 rounded-xl shadow-lg w-96 mx-auto mt-10">
      <h2 className="text-xl font-bold text-center mb-4">Bot Configuration</h2>

      <label className="block mb-2">Custom Message:</label>
      <input
        type="text"
        value={message}
        onChange={(e) => setInputValue(e.target.value)}
        className="w-full p-2 border rounded"
      />
      <label className="block mt-4 mb-2">Trigger Word:</label>
      <input
        type="text"
        value={triggerWord}
        onChange={(e) => setTriggerWord(e.target.value)}
        className="w-full p-2 border rounded"
      />

      <label className="block mt-4 mb-2">Upload Excel File:</label>
      <input
        type="file"
        onChange={handleFileUpload}
        className="w-full p-2 border rounded"
      />

      <button
        onClick={sendConfig}
        className="mt-6 w-full bg-blue-500 text-white py-2 rounded hover:bg-blue-600"
      >
        Save Configuration
      </button>
    </div>
    
  );
}
