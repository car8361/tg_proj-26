import {useEffect, useRef, useState} from "react";
import ReCAPTCHA from "react-google-recaptcha"
import {RegisterBodyZod} from "../queries/auth/types.ts";
import {useMutationRegister} from "../queries/auth/mutations.ts";
import { Eye, EyeOff } from "lucide-react";

function Login() {
    const [errMsg, setErrMsg] = useState("");
    const [userErr, setUserErr] = useState("");
    const [emailErr, setEmailErr] = useState("");
    const [passErr, setPassErr] = useState("");
    const [passConfErr, setPassConfErr] = useState("");
    const wrapCaptchaRef = useRef<HTMLDivElement>(null);
    const captcha = useRef<string | null>(null);
    const [captchaScale, setCaptchaScale] = useState<number>(1);
    const captchaX = 304;
    const captchaY = 78;

    useEffect(() => {
        const innerDiv = wrapCaptchaRef.current;
        if (!innerDiv) return;
        const observer = new ResizeObserver(([entry]) => setCaptchaScale(entry.contentRect.width / captchaX));
        observer.observe(innerDiv);
        return () => observer.disconnect();
    }, [])

    const registerMut = useMutationRegister();

    const Register = (event: React.SubmitEvent<HTMLFormElement>) => {
        event.preventDefault();
        const userInputs = Object.fromEntries(new FormData(event.currentTarget));
        console.log("USER INPUTS: ", userInputs);
        const result = RegisterBodyZod.safeParse({...userInputs, captchaToken: String(captcha.current)});
        console.log("PARSING RESULT DATA: ", result.data);
        if (!result.success) {
            console.log("PARSING FAIL ", result.error);
            return setErrMsg(result.error.issues[0].message);
        }
        registerMut.mutate(result.data);
    }

    const timeout = useRef<number>(undefined);

    const inputChanged = (value: string, type: string) => {
        setErrMsg("");
        setUserErr("");
        setEmailErr("");
        setPassConfErr("");
        setPassErr("");
        clearTimeout(timeout.current);
        timeout.current = setTimeout(() => {
            if (type === "username") {
                userInputChanged(value);
            }
            if (type === "password") {
                passwordInputChanged(value);
            }
            if (type === "email") {
                emailInputChanged(value);
            }
        }, 800);
    }


    const userInputChanged = (value: string) => {
        if ((value.length < 3) && (value.length !== 0) || value.length > 64) {
            return setUserErr("Must contain 3 - 64 allowed characters");
        }
        if (/[^a-zA-Z0-9_]/.test(value)) {
            return setUserErr("Username contains blocked characters");
        }
        //fetch jestli je user volný
        fetch(`/api/auth/user?username=${value}`)
        .then(res => {
            if (res.status === 409) {
                return setUserErr("Username taken");
            }
        })
    }

    const emailInputChanged = (value: string) => {
        fetch(`/api/auth/email?email=${value}`)
            .then(res => {
                if (value.length < 3) {
                    return setEmailErr("");
                }
                if (res.status === 409) {
                    return setEmailErr("E-mail already in use");
                }
                if (res.status === 400) {
                    return setEmailErr("Not an e-mail");
                }
            })
    }

    const passwordInputChanged = (value: string) => {
        if (value.length < 3 || value.length > 64) {
            return setPassErr("Must contain 3 - 64 symbols");
        }
        if (!(/[a-zA-Z]/.test(value) && /[\d]/.test(value) && /[^a-zA-Z0-9]/.test(value))) {
            return setPassErr("Must contain 3 - 64 allowed characters, at least 1 letter, 1 number and 1 symbol");
        }
    }

    const errStyle = "text-red-500 text-sm lg:text-lg";
    const nonErrStyle = "text-gray-500 text-sm lg:text-lg";

    const [showPass, setShowPass] = useState(false);
    const [showConfPass, setShowConfPass] = useState(false);

    return (
        <form className={`flex flex-col w-[60%] mx-auto my-auto max-w-[500px] gap-2 lg:text-3xl`} onSubmit={Register}
        >
            <h1 className="font-bold text-digital-500 font-bold text-center text-2xl lg:text-5xl sm:mb-5 lg:mb-10">Chat Registration</h1>
            <div className="flex flex-col">
                <label htmlFor="input-login-username" className={`font-bold text-digital-500`}>Username</label>
                <input id="input-login-username" onChange={(e) => inputChanged(e.currentTarget.value, "username")} name="username"
                       className={`
                       transition-all hover:bg-digital-50 duration-75 border border-digital-300 rounded-md px-2 py-[1px]
                       `} />
                <p className={userErr ? errStyle : nonErrStyle}>{userErr || "Unique 3 - 64 letter"}</p>
            </div>
            <div className="flex flex-col">
                <label htmlFor="input-login-email" className={`font-bold text-digital-500`}>E-mail</label>
                <input id="input-login-email" onChange={(e) => inputChanged(e.currentTarget.value, "email")} name="email"
                       className={`
                       transition-all hover:bg-digital-50 duration-75 border border-digital-300 rounded-md px-2 py-[1px]
                       `} />
                <p className={emailErr ? errStyle : nonErrStyle}>{emailErr || "Your e-mail address"}</p>
            </div>
            <div className="flex flex-col" onClick={(e) => {
                document.getElementById("input-login-password")?.focus();
            }}>
                <label htmlFor="input-login-password" className={`font-bold text-digital-500`}>Password</label>
                <div className="flex transition-all hover:bg-digital-50 duration-75 border border-digital-300 rounded-md px-2 py-[1px] cursor-text relative">
                    <input id="input-login-password" type={showPass ? "text" : "password"} onChange={(e) => inputChanged(e.currentTarget.value, "password")} name="password"
                           className={`outline-none cursor-text pr-10 w-full`}    />
                    <button className="p-2 group cursor-pointer transition-all duration-75 right-0 top-1/2 -translate-y-1/2 absolute"
                        onClick={(e) => {
                            e.preventDefault();
                            setShowPass(v => !v);
                        }}
                    >
                        {showPass ? (
                            <EyeOff />
                        ) : (
                            <Eye/>
                        )}
                    </button>
                </div>
                <p className={passErr ? errStyle : nonErrStyle}>{passErr || "Password must have 3 - 64 valid characters, a letter, a number, a symbol"}</p>
            </div>
            <div className="flex flex-col">
                <label htmlFor="input-login-confirm-password" className={`font-bold text-digital-500`}>Confirm password</label>
                <div className="flex transition-all hover:bg-digital-50 duration-75 border border-digital-300 rounded-md px-2 py-[1px] cursor-text relative">
                    <input id="input-login-confirm-password" type={showConfPass ? "text" : "password"} name="confirmPassword"
                           className={`outline-none cursor-text pr-10 w-full`} />
                    <button className="p-2 group cursor-pointer transition-all duration-75 right-0 top-1/2 -translate-y-1/2 absolute"
                            onClick={(e) => {
                                e.preventDefault();
                                setShowConfPass(v => !v);
                            }}
                    >
                        {showConfPass ? (
                            <EyeOff />
                        ) : (
                            <Eye/>
                        )}
                    </button>
                </div>
                <p className={passConfErr ? errStyle : nonErrStyle}>{passConfErr || "Your password again"}</p>
            </div>
            <div ref={wrapCaptchaRef} className="w-full" style={{height: captchaY * captchaScale}}>
                <div style={{scale: captchaScale, transformOrigin: "0 0"}}>
                    <ReCAPTCHA
                        sitekey={import.meta.env.VITE_RECAPTCHA_PUBLIC}
                        onChange={v => captcha.current = v}
                    ></ReCAPTCHA>
                </div>
            </div>
            <button disabled={!captcha} className={`
            transition-all duration-150
            bg-digital-500 hover:bg-digital-400
            rounded-md mt-2 font-bold text-white cursor-pointer py-[1px] leading-normal
            `}>Register</button>
            {errMsg && (
                <p className={errStyle}>{errMsg}</p>
            )}
            <a href="/login" className="transition-colors mt-1 text-digital-400 justify-end hover:text-digital-300">Already have an account?</a>
        </form>
    )
}

export default Login;