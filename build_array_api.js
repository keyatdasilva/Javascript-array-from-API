const BASE_URL = "https://matthew-dean-brown.github.io/lifechoices_api/";

// Treat 1 December 2026 as today's date
const today = new Date("2026-12-01");

// Gets one collection (books, authors, members or loans) from the data
async function getCollection(name) {
  const response = await fetch(BASE_URL);

  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`);
  }

  const data = await response.json();
  return data[name];
}

async function run() {
  try {
    const books = await getCollection("books");
    const members = await getCollection("members");
    const loans = await getCollection("loans");

    // Create an empty array and use forEach() and push() to fill it with { title, genre } objects from the books
    const bookSummaries = [];
    books.forEach((book) => {
      bookSummaries.push({ title: book.title, genre: book.genre });
    });
    console.log("Book titles and genres:", bookSummaries);

    // Use map() to build an array of member full names
    const memberNames = members.map(
      (member) => `${member.firstName} ${member.lastName}`,
    );
    console.log("Member full names:", memberNames);

    // Build an array of all the genres, with no duplicates
    const genres = [...new Set(books.map((book) => book.genre))];
    console.log("Genres:", genres);

    // Build an array of the books that are out of stock (available is 0)
    const outOfStock = books.filter((book) => book.available === 0);
    console.log("Out of stock books:", outOfStock);

    // Build an array of overdue loans: not yet returned and due before today
    const overdueLoans = loans.filter(
      (loan) => !loan.returned && new Date(loan.due) < today,
    );
    console.log("Overdue loans:", overdueLoans);

    // Combine the members and loans to build an array of { name, totalLoans } objects
    const loanTotals = members.map((member) => {
      const memberLoans = loans.filter((loan) => loan.memberId === member.id);
      return {
        name: `${member.firstName} ${member.lastName}`,
        totalLoans: memberLoans.length,
      };
    });
    console.log("Total loans per member:", loanTotals);

    // BONUS: Use template literals to display one of your arrays as an HTML list on a web page
    if (typeof document !== "undefined") {
      const listItems = loanTotals
        .map(
          (member) => `<li>${member.name} - ${member.totalLoans} loan(s)</li>`,
        )
        .join("");
      document.getElementById("loan-list").innerHTML = `<ul>${listItems}</ul>`;
    }
  } catch (error) {
    console.log("Sorry, something went wrong while getting the data.");
    console.log("Details:", error.message);
  }
}

run();
