const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("excelAPI", {
  addMaterial: (data) => ipcRenderer.invoke("add-material", data),
  getStock: () => ipcRenderer.invoke("get-stock"),
  addStock: (data) => ipcRenderer.invoke("add-stock", data),
  createRequestSlip: (data) => ipcRenderer.invoke("create-request-slip", data),
  saveSlipPDF: (html, slipNo) =>ipcRenderer.invoke("save-slip-pdf", html, slipNo),
  adminIssueStock: (data) => ipcRenderer.invoke("admin-issue-stock", data),
  getRequestSlip: (slipNo) =>ipcRenderer.invoke("get-request-slip", slipNo),
  getAllSlips: () =>ipcRenderer.invoke("get-all-slips"),
  getNextMaterialCode: () =>ipcRenderer.invoke("get-next-material-code"),
  getIssueHistory: () =>ipcRenderer.invoke("get-issue-history"),






 

});
