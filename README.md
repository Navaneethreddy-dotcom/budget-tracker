# Budget Tracker

A web app to track daily expenses, see where your money goes, and stay within your budget.

## Features
- Add expenses by category
- Expense history
- Calendar view of spending
- Charts and monthly totals
- Manage your own categories
- Light and dark theme

## Tech Used
- Java, Spring Boot
- MySQL
- HTML, CSS, JavaScript


## How to Run
1. Install Java, Maven and MySQL.
2. Create a MySQL database named `budget_tracker`, then run `schema.sql` in it (for example with MySQL Workbench) to create the tables.
3. In the project folder, create a file named `local.properties` with this line:
   `spring.datasource.password=YOUR_MYSQL_PASSWORD`
4. Run the app: `./mvnw spring-boot:run`
5. Open http://localhost:9090 in your browser.

## Author
Navaneeth Reddy - [GitHub](https://github.com/Navaneethreddy-dotcom)
