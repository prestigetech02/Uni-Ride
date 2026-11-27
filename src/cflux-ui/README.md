# CFluxShuttle UI — Figma-matched screens

Pixel-close React components for the polished screens in  
[CFluxShuttle Figma](https://www.figma.com/design/4AFbqtxZJ066mzkYAWfjSF/CFluxShuttle).

## Screens included

| Component | Figma node | Description |
|-----------|------------|-------------|
| `Welcome` | `135:606` | Landing: logo, headline, Get Started / Learn More, bus art, feature icons |
| `Login`    | `135:78`   | Welcome back, matric + password, remember me, bus footer |
| `Signup`   | `135:143`  | Create account form + verification note |

## Brand tokens (from Figma)

- Teal: `#056369`
- Gold: `#f4b400`
- Dark teal: `#053336`
- Grey: `#9a9a9a`
- Fonts: Roboto + DM Sans

## How to use in your Vite project

1. Copy the whole `cflux-ui` folder into your project, e.g.:

   ```
   src/cflux-ui/
     assets/
     components/
   ```

2. Import a screen:

   ```jsx
   import Welcome from './cflux-ui/components/Welcome';
   import Login from './cflux-ui/components/Login';
   import Signup from './cflux-ui/components/Signup';

   // Example routing
   function App() {
     const [screen, setScreen] = useState('welcome');

     if (screen === 'login') {
       return (
         <Login
           onSubmit={(data) => console.log(data)}
           onForgotPassword={() => setScreen('reset')}
           onCreateAccount={() => setScreen('signup')}
         />
       );
     }

     if (screen === 'signup') {
       return (
         <Signup
           onSubmit={(data) => console.log(data)}
           onLogin={() => setScreen('login')}
         />
       );
     }

     return (
       <Welcome
         onGetStarted={() => setScreen('login')}
         onLearnMore={() => {}}
         onMenu={() => {}}
       />
     );
   }
   ```

3. Ensure your root CSS does not force a different body background that fights the screens. A simple reset helps:

   ```css
   html, body, #root {
     margin: 0;
     min-height: 100%;
     background: #fff;
   }
   ```

## Next screens

Still available in Figma (same file) when you want them:

- Reset password (`135:123`)
- Student dashboard
- Trip details / seat selection
- Side drawer menu

Send a Figma link to a specific frame (with `node-id=…`) or paste your current `src` tree and I will match the next screens the same way.