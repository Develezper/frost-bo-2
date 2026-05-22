import React, { useState } from "react"
import { useNavigate } from "react-router-dom"
import styles from "./login.module.css"
import Logo from "../../assets/logo.png"
import { THEME } from '../../theme';
import { ENDPOINT } from "../../config"
import { Session } from "../../types"
import Loader from "../../components/Loader/Loader";

function Login() {
  const navigate = useNavigate()

  const [login, setLogin] = useState({
    numIdent: "",
    password: "",
  })

  const [isLoading, setIsLoading] = useState<boolean>(false)
  const [serverError, setServerError] = useState<string>("")
  const [validationErrors, setValidationErrors] = useState({
    numIdent: '',
    password: ''
  })

  const onSubmit = () => {
    // Validate required fields locally before making the API call
    if(login.numIdent === '' || login.password === ''){
      setValidationErrors({
        numIdent: 'Este campo no puede estar vacio',
        password: 'Este campo no puede estar vacio'
      })
      return
    }
    
    // Clear previous errors and initialize the loading state
    setServerError("")
    setIsLoading(true)
    setValidationErrors({numIdent: '', password: ''})

    fetch(`${ENDPOINT.auth.login}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(login),
    })
    .then((res) => {
      if (res.ok) {
        return res.json()
      }
      
      // Handle specific HTTP error codes to provide accurate user feedback
      if (res.status === 404) {
        throw new Error("Error de conexión con el servidor (404).")
      }
      if (res.status === 400 || res.status === 401) { 
        throw new Error("Usuario o contraseña incorrectos")
      }
      
      // Catch-all for unexpected server errors (e.g., 500, 503)
      throw new Error("Ocurrió un error inesperado en el servidor. Intenta más tarde.")
    })
    .then((data: Session) => {
      // Check for logical errors returned by the API despite a 200 OK status
      if (data.success === false) {
        setServerError("Usuario o contraseña incorrectos") 
      } else {
        // Save session data and redirect the user upon successful authentication
        localStorage.setItem("key", data.token)
        localStorage.setItem("user", JSON.stringify(data.user))
        navigate("bo", { replace: true })
      }
    })
    .catch((error) => {
      // Display the specific error message caught from the promise chain
      setServerError(error.message) 
    })
    .finally(() => {
      // Ensure the loader is always hidden, regardless of success or failure
      setIsLoading(false)
    })
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setLogin({...login, [e.target.name]: e.target.value})
  }

  return (
    <>
      <section className={styles.login}>
        {isLoading ? <div className={styles.loaderContainer}><Loader/></div> :
        <div className={styles.wrapper}>
          <img src={Logo} alt="logo" width={100} height={80}  />
          <h3 className={styles.title} style={{color: THEME.primary}}>Bienvenido</h3>
          <div className={styles.inputsContainer} >
              <div>
                <label>Identificación</label>
                <input
                  type="text"
                  placeholder="Numero de identificación"
                  onChange={handleChange}
                  name="numIdent"
                  value={login.numIdent}
                />
                {
                  validationErrors.numIdent.length > 0 && (
                      <p className={styles.error} style={{fontSize: 12}}>{validationErrors.numIdent}</p>
                  )
                }
                {
                  serverError && (
                    <p className={styles.error} style={{fontSize: 12}}>{serverError}</p> 
                  )
                }
              </div>  
              <div>
                <label>Contraseña</label>
                <input  
                  type="password"
                  placeholder="Contraseña"
                  onChange={handleChange}
                  name="password"
                  value={login.password}
                />
                {
                  validationErrors.password && (
                    <p className={styles.error} style={{fontSize: 12}}>{validationErrors.password}</p>
                  )
                }
              </div>
              <div>
                <p style={{fontSize: 12}}>¿Olvidaste tu contraseña?</p>
              </div>
              <button
                onClick={() => {
                  onSubmit()
                }} 
                style={{ backgroundColor: THEME.blue }}
                disabled={isLoading}
              >
                {isLoading ? "....." : "Ingresar"}
              </button>
          </div>
        </div>
        }
      </section>
    </>
  )
}

export default Login