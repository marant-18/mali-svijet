
import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";

const AuthContext = createContext(null);

const VALIDATE_URL =
  "https://front6.edukacija.online/backend/wp-json/jwt-auth/v1/token/validate";

const USER_URL =
  "https://front6.edukacija.online/backend/wp-json/wp/v2/users/me?context=edit";

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() =>
    localStorage.getItem("maliSvijetToken")
  );

  const [nadimak, setNadimak] = useState(() =>
    localStorage.getItem("maliSvijetNadimak")
  );

  const [provjereniToken, setProvjereniToken] =
    useState(null);

  const [greskaProvjere, setGreskaProvjere] =
    useState("");

  const [korisnik, setKorisnik] = useState(null);

  const login = useCallback((newToken, newNadimak) => {
    localStorage.setItem("maliSvijetToken", newToken);
    localStorage.setItem("maliSvijetNadimak", newNadimak);

    setProvjereniToken(null);
    setGreskaProvjere("");
    setKorisnik(null);
    setToken(newToken);
    setNadimak(newNadimak);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem("maliSvijetToken");
    localStorage.removeItem("maliSvijetNadimak");

    setToken(null);
    setNadimak(null);
    setKorisnik(null);
    setProvjereniToken(null);
    setGreskaProvjere("");
  }, []);

  useEffect(() => {
    if (!token) return;

    const controller = new AbortController();

    async function provjeriPrijavljenogKorisnika() {
      setGreskaProvjere("");
      setProvjereniToken(null);
      setKorisnik(null);

      try {
        const headers = {
          Authorization: `Bearer ${token}`,
        };

        // 1. PROVJERA JWT TOKENA

        const response = await fetch(VALIDATE_URL, {
          method: "POST",
          headers,
          signal: controller.signal,
        });

        const data = await response.json();

        if (controller.signal.aborted) return;

        if (
          response.status === 401 ||
          response.status === 403
        ) {
          logout();
          return;
        }

        if (
          !response.ok ||
          data.code !== "jwt_auth_valid_token"
        ) {
          throw new Error(
            "Token nije moguće provjeriti."
          );
        }

        // 2. DOHVAĆANJE KORISNIČKIH PODATAKA

        const userResponse = await fetch(USER_URL, {
          headers,
          signal: controller.signal,
        });

        if (controller.signal.aborted) return;

        if (userResponse.status === 401) {
          logout();
          return;
        }

        if (!userResponse.ok) {
          throw new Error(
            "Nije moguće dohvatiti korisničke podatke."
          );
        }

        const userData = await userResponse.json();

        if (controller.signal.aborted) return;

        if (
          !userData.id ||
          !Array.isArray(userData.roles)
        ) {
          throw new Error(
            "Nije moguće potvrditi korisničku ulogu."
          );
        }

        // 3. SPREMANJE PODATAKA KORISNIKA

        setKorisnik({
          id: userData.id,
          ime: userData.first_name || "",
          prezime: userData.last_name || "",
          korisnickoIme: userData.username || "",
          email: userData.email || "",
          naziv: userData.name || "",
          uloge: userData.roles,
        });

        setProvjereniToken(token);

      } catch (error) {
        if (controller.signal.aborted) return;

        setKorisnik(null);
        setProvjereniToken(null);

        setGreskaProvjere(
          error.message ||
            "Trenutačno nije moguće provjeriti prijavu."
        );
      }
    }

    provjeriPrijavljenogKorisnika();

    return () => controller.abort();
  }, [token, logout]);

  // SINKRONIZACIJA PRIJAVE IZMEĐU KARTICA

  useEffect(() => {
    const handleStorageChange = (e) => {
      if (
        e.key === "maliSvijetToken" ||
        e.key === "maliSvijetNadimak" ||
        e.key === null
      ) {
        const noviToken =
          localStorage.getItem("maliSvijetToken");

        const noviNadimak =
          localStorage.getItem("maliSvijetNadimak");

        if (noviToken !== token) {
          setKorisnik(null);
          setProvjereniToken(null);
          setGreskaProvjere("");
          setToken(noviToken);
        }

        setNadimak(noviNadimak);
      }
    };

    window.addEventListener(
      "storage",
      handleStorageChange
    );

    return () =>
      window.removeEventListener(
        "storage",
        handleStorageChange
      );
  }, [token]);

  // STATUS PRIJAVE

  const isAuthenticated = Boolean(
    token &&
    korisnik &&
    provjereniToken === token
  );

  const provjeraPrijave = Boolean(
    token &&
    provjereniToken !== token &&
    !greskaProvjere
  );

  // KORISNIČKE ULOGE

  const isAdmin = Boolean(
    isAuthenticated &&
    korisnik?.uloge.includes("administrator")
  );

  const isKupac = Boolean(
    isAuthenticated &&
    !isAdmin &&
    (
      korisnik?.uloge.includes("subscriber") ||
      korisnik?.uloge.includes("customer")
    )
  );

  const uloga = isAdmin
    ? "administrator"
    : isKupac
    ? "kupac"
    : null;

  // DIJELJENJE PODATAKA S OSTALIM KOMPONENTAMA

  return (
    <AuthContext.Provider
      value={{
        token,
        nadimak,
        korisnik,
        uloga,
        isAdmin,
        isKupac,
        isAuthenticated,
        provjeraPrijave,
        greskaProvjere,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth mora biti unutar AuthProvider komponente."
    );
  }

  return context;
}
