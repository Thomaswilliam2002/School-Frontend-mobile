// import 'dotenv/config';

export default ({ config }) => {
  const isProd = process.env.NODE_ENV === 'production';

  return {
    ...config,
    extra: {
      API_URL: process.env.API_URL || 'http://192.168.100.6:8000',
      ENV: isProd ? 'production' : 'development',
    },
  };
};

// console.log("MODE:", process.env.NODE_ENV);
// console.log("API:", process.env.API_URL);

// import 'dotenv/config';
// import fs from 'fs';
// import path from 'path';
// import dotenv from 'dotenv';

// export default ({ config }) => {

//   const envFile = process.env.NODE_ENV === 'production'
//     ? '.env.production'
//     : '.env.development';

//   const envPath = path.resolve(__dirname, envFile);

//   if (fs.existsSync(envPath)) {
//     dotenv.config({ path: envPath });
//   }

//   console.log("ENV:", process.env.NODE_ENV);
//   console.log("API:", process.env.API_URL);

//   return {
//     ...config,
//     extra: {
//       API_URL: process.env.API_URL,
//       ENV: process.env.NODE_ENV,
//     },
//   };
// };

// import 'dotenv/config'; // Charge .env par défaut

// export default ({ config }) => {
//   return {
//     ...config,
//     extra: {
//       // On utilise une valeur de secours si le .env n'est pas lu
//       API_URL: process.env.API_URL, // || "http://192.168.100.6:8000"
//       ENV: process.env.NODE_ENV || "development",
//     },
//   };
// };