import { createContext, useContext, useState } from "react";

const FriendsContext = createContext();

export function FriendsProvider ({children}) {
    const [pending, setPending] = useState([]);

    return (
        <FriendsContext.Provider value={{ pending, setPending}}>
            {children}
        </FriendsContext.Provider>
    );
}

export function useFriends() {
    return useContext(FriendsContext);
}
