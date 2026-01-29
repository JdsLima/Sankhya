import React, { createContext, useContext, useState, ReactNode } from "react";

interface AuthToken {
  token: string;
  type: string;
  expiration: string;
}

interface AppContextType {
  authToken: AuthToken | null;
  setAuthToken: (token: AuthToken | null) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

interface AppProviderProps {
  children: ReactNode;
}

export const AppProvider: React.FC<AppProviderProps> = ({ children }) => {
  const [authToken, setAuthToken] = useState<AuthToken | null>(null);

  console.log("Auth Token in Context:", authToken);
  return (
    <AppContext.Provider value={{ authToken, setAuthToken }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error("useAppContext must be used within an AppProvider");
  }
  return context;
};
