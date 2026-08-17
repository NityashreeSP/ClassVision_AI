const { Sequelize } = require("sequelize");
const path = require("path");


const databasePath = path.join(
    __dirname,
    "classvision.db"
);


const sequelize = new Sequelize({

    dialect: "sqlite",

    storage: databasePath,

    logging: false

});


async function connectDatabase() {

    try {

        await sequelize.authenticate();

        console.log(
            "SQLite database connected successfully."
        );

    } catch (error) {

        console.error(
            "Database connection failed:",
            error
        );

        throw error;

    }

}


async function createTables() {

    try {

        require("./models");

        console.log(
            "Database models loaded successfully."
        );

    } catch (error) {

        console.error(
            "Database model loading failed:",
            error
        );

        throw error;

    }

}


module.exports = {

    sequelize,

    connectDatabase,

    createTables

};