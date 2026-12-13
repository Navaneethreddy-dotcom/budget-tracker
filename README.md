# Budget Tracker

A mobile-first personal budget app built with **Java, Spring Boot, MySQL and vanilla JavaScript**. Set one monthly budget, log an expense in two taps, and always see what you have spent and what is left.

![Home screen in dark mode](docs/screenshots/home-dark.png)

## Features

- **One-time budget setup.** Enter your monthly amount once. You can edit it any time.
- **Spent, remaining and safe-to-spend.** The home screen shows your total, what you spent, what is left, and how much you can spend per day for the rest of the month. The remaining amount turns amber near the limit and red when you are over.
- **One-tap expenses.** Tap a button such as Food or Travel, type the amount, and the date and time are saved for you. You can also pick an earlier date for expenses you forgot to log.
- **Your own buttons.** Create buttons with your own name, icon and color. Edit them, or delete them while moving their expenses to another button.
- **Recurring expenses.** Add rent or a subscription once and it is created automatically every month. A past first date adds the missed months. Rules can be paused, resumed, edited or deleted.
- **Calendar.** A month view with the amount spent on each day in red, and a list of that day's expenses.
- **Charts.** A category doughnut chart and a monthly bar chart compared with your budget, for any month or the last six months.
- **History.** Every expense grouped by month, with edit and delete.
- **Light and dark themes** with a toggle that remembers your choice.

## Screenshots

| Home | Calendar |
|---|---|
| ![Home](docs/screenshots/home-dark.png) | ![Calendar](docs/screenshots/calendar-dark.png) |

| Charts | History |
|---|---|
| ![Charts](docs/screenshots/charts-dark.png) | ![History](docs/screenshots/history-dark.png) |

| Light theme | Recurring expenses |
|---|---|
| ![Light theme](docs/screenshots/home-light.png) | ![Recurring](docs/screenshots/recurring-dark.png) |

## Tech stack

| Layer | Technology |
|---|---|
| Backend | Java 17, Spring Boot, Spring Web, Spring Data JPA (Hibernate) |
| Database | MySQL 8 |
| Frontend | HTML, CSS (custom properties for theming), vanilla JavaScript |
| Build | Maven (wrapper included) |

The frontend is served by Spring Boot itself from `src/main/resources/static`, so the whole app runs as one project.

## Getting started

### Prerequisites

- JDK 17 or newer
- MySQL 8
- Git

### Run it locally

1. **Clone the project**

   ```bash
   git clone https://github.com/Navaneethreddy-dotcom/budget-tracker.git
   cd budget-tracker
   ```

2. **Create the database.** Run `schema.sql` in MySQL (Workbench or the command line). It creates the `budget_tracker` database, the tables and the default category buttons.

3. **Add your database password.** Copy `local.properties.example` to a new file named `local.properties` in the project folder and put your MySQL password in it:

   ```properties
   spring.datasource.password=your_mysql_password
   ```

   `local.properties` is listed in `.gitignore`, so your password is never committed.

4. **Start the app**

   ```bash
   ./mvnw spring-boot:run
   ```

   On Windows PowerShell use `.\mvnw spring-boot:run`.

5. Open **http://localhost:9090**. On the first visit you will be asked for your monthly budget.

## How it works

- The pages in `static/` call a REST API under `/api` with `fetch`.
- Spring Data JPA maps four tables: `settings`, `categories`, `expenses` and `recurring_expenses`.
- The home summary (spent, remaining, days left, safe-to-spend) is calculated on the server with a `SUM` query for the current month.
- The expense date and time are set on the server unless a date is chosen, and future dates are rejected.
- **Recurring expenses** are created by a service that runs when the app starts and every night at 00:05. It keeps the date of the last expense it created for each rule, so it can catch up on months missed while the app was off and never creates the same month twice.
- Deleting a button that is in use moves its expenses and rules to another button inside one database transaction, so nothing is lost if something fails.

## API overview

| Method | Endpoint | Purpose |
|---|---|---|
| GET, PUT | `/api/budget` | Read or save the monthly budget |
| GET | `/api/summary` | Spent, remaining, days left, safe-to-spend |
| GET, POST | `/api/categories` | List or add buttons |
| GET, PUT, DELETE | `/api/categories/{id}` | Read, edit or delete a button (`?moveTo=` moves its expenses) |
| GET | `/api/categories/{id}/usage` | How many expenses and rules use a button |
| GET, POST | `/api/expenses` | List or add expenses |
| GET | `/api/expenses/month?year=&month=` | Expenses of one month |
| PUT, DELETE | `/api/expenses/{id}` | Edit or delete an expense |
| GET, POST | `/api/recurring` | List or add recurring rules |
| PUT, DELETE | `/api/recurring/{id}` | Edit, pause, resume or delete a rule |
| GET | `/api/charts/categories` | Totals per category (`months`, `year`, `month`) |
| GET | `/api/charts/monthly` | Monthly totals for the bar chart |

## Project structure

```
src/main/java/com/budgettracker/budget_tracker   Controllers, entities, repositories, services
src/main/resources/static                        HTML, CSS and JavaScript for every page
schema.sql                                       Database setup script
```

## What I learned

- Designing a small REST API with Spring Boot and JPA, including aggregate queries with `GROUP BY`
- Scheduled tasks and making them safe to run repeatedly
- Transactions for multi-step changes
- Building accessible, themeable pages with plain JavaScript, with no framework

## Possible next steps

- Login and multiple users, so the app can be deployed publicly
- Per-category budget limits
- Automated tests
- Export to CSV

## Author

Built by **Navaneeth Reddy** · [GitHub](https://github.com/Navaneethreddy-dotcom)