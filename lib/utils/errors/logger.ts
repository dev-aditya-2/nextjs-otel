export const logError = ({ error, info, message }: { error: any; info?: any; message?: string }) => {
  console.error(message || "Error occurred:", error, info);
};

