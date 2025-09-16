class Transaction {
  constructor(
    public readonly originAccount: string,
    public readonly destinyAccount: string,
    public readonly amount: number,
    public readonly date: string
  ){
    this.destinyAccount = destinyAccount;
    this.originAccount = originAccount;
    this.amount = amount;
    this.date = date;
  };
}

function parseTransaction(value: string): Transaction {
    const [originAccount, destinyAccount, amount, date] = value.split(" ");
    return new Transaction(
      originAccount!,
      destinyAccount!,
      Number.parseFloat(amount ?? "0"),
      date!
    );
}

const transaction = parseTransaction("conta-1 conta-2 876.23 2023-01-31");

interface TransactionRepository {
    ingest(transactionString: string): void
    fetchHistory(accountId: string): Array<Transaction>
    isBalanceConsistent(accountId: string, currentBalance: number): boolean
}

class DuplicateTransactionError extends Error {
    constructor() {
        super("Transação duplicada")
    }
}

class TransactionRepositoryImpl implements TransactionRepository {
  private readonly transactions: Array<Transaction> = [];

  ingest(transactionString: string): void {
    const transaction = parseTransaction(transactionString);
    if (
      this.transactions.some(
        (tr) =>
          tr.amount === transaction.amount &&
          tr.date === transaction.date &&
          tr.destinyAccount === transaction.destinyAccount &&
          tr.originAccount === transaction.originAccount
      )
    )
      throw new DuplicateTransactionError();
    this.transactions.push(transaction);
  }
  fetchHistory(accountId: string): Array<Transaction> {
    const transactions = this.transactions.filter(
      (transaction) =>
        transaction.destinyAccount === accountId ||
        transaction.originAccount === accountId
    );
    return [...transactions];
  }

  isBalanceConsistent(accountId: string, currentBalance: number): boolean {
    const transactions = this.fetchHistory(accountId);
    const sendedAmount = transactions.reduce((total, transaction) => {
      if (transaction.originAccount === accountId)
        return total + transaction.amount;
      return total;
    }, 0);
    const receiveAmount = transactions.reduce(
      (total, transaction) => {
        if (transaction.destinyAccount === accountId)
          return total + transaction.amount;
        return total;
      },
      0
    );
    return (receiveAmount - sendedAmount) === currentBalance;
  }
}

const transactionRepo = new TransactionRepositoryImpl();
transactionRepo.ingest("conta-1 conta-2 10.50 2023-01-31");
transactionRepo.ingest("conta-2 conta-3 10.50 2023-01-31");
transactionRepo.ingest("conta-3 conta-2 10.50 2023-01-31");

console.log(transactionRepo.isBalanceConsistent("conta-4", 0))
