import type { QuizItem } from '../../types';

export const delivery: QuizItem[] = [
  {
    id: 'quiz-manual-change-drift',
    questionId: 'del-why-iac',
    prompt:
      'Your servers are defined in Terraform. During an incident, a colleague makes one of them bigger by hand, in the cloud console, and nobody changes the code. A week later, someone applies another change from the same code. What happens to the server?',
    options: [
      {
        text: 'Terraform sets it back to the size in the code, along with the new change.',
        correct: true,
        why: 'The code describes the result you want, so Terraform sees the manual change as a difference to correct. The plan shows it, if someone reads it. After an emergency change by hand, update the code too.',
      },
      {
        text: 'Terraform leaves it alone, because it only touches what changed in the code.',
        why: 'Terraform does not look at what changed in Git. It compares the whole code with what really exists, and corrects every difference in the attributes that it manages.',
      },
      {
        text: 'Terraform stops with an error, because the server does not match its state.',
        why: 'A difference like this is not an error. Before planning, Terraform reads the real size, and then it plans the steps to get back to the code.',
      },
      {
        text: 'Terraform changes the code, so that it matches the server that now exists.',
        why: 'Terraform never rewrites your code. The code is what tells it what to do, so a person has to decide which of the two is right.',
      },
    ],
  },
  {
    id: 'quiz-flag-release',
    questionId: 'del-deploy-vs-release',
    prompt:
      'You have a new checkout and you are not sure about it. You want to try it with 1% of your customers, and be able to turn it off in seconds without another deployment. How do you do it?',
    options: [
      {
        text: 'Deploy it behind a feature flag, and turn the flag on for 1% of customers.',
        correct: true,
        why: 'Deploying puts the code in production, and releasing lets customers use it. A flag separates the two, so going back is a switch. Remove the flag when the new checkout is final, or it becomes one more path to test.',
      },
      {
        text: 'Deploy it at night, and go back to the old version if there are problems.',
        why: 'Every customer gets it at once, only at a quieter time. Going back needs another deployment, which takes minutes and also removes the other changes in that version.',
      },
      {
        text: 'Keep it in its own branch, and merge it after some weeks of testing there.',
        why: 'A long-lived branch moves away from the main one and is harder to merge every day. It also tells you nothing about how real customers react.',
      },
      {
        text: 'Install it in the test environment, and invite 1% of the customers there.',
        why: 'A test environment does not have their real orders, payments or traffic. You would learn little about how the checkout works in production.',
      },
    ],
  },
  {
    id: 'quiz-count-shifts',
    questionId: 'del-tf-count',
    prompt:
      'This code has already been applied. Now you remove "alice" from the list. What does Terraform plan to do?',
    codeLang: 'hcl',
    code: `variable "users" {
  default = ["alice", "bob", "carol"]
}

resource "aws_iam_user" "team" {
  count = length(var.users)
  name  = var.users[count.index]
}`,
    options: [
      {
        text: 'Rename the first two users and destroy the third, as the positions move.',
        correct: true,
        why: 'With count, each user is known by its position. Bob moves to position 0 and carol to position 1, so Terraform renames the users that were there, and position 2 disappears. Applying it may even fail, because the name bob is still in use. With for_each, each user is known by its name, and only alice goes.',
      },
      {
        text: 'Destroy the user called alice, and leave the other two as they are now.',
        why: 'This is what you want, and what for_each would do. With count, Terraform does not know the users by name, only as team[0], team[1] and team[2].',
      },
      {
        text: 'Destroy the three users, and create two new ones from the shorter list.',
        why: 'Terraform does not start again when a list changes. It compares position by position, and it can change the name of an existing user without creating it again.',
      },
      {
        text: 'Nothing, until someone also removes alice from the state by hand.',
        why: 'Changing the code is enough: Terraform compares it with the state and plans the difference. Removing something from the state only makes Terraform forget it.',
      },
    ],
  },
  {
    id: 'quiz-rename-column-rollout',
    questionId: 'del-rename-column',
    prompt:
      'An app runs on 20 pods. The pipeline first renames the column email to email_address in the database, and then replaces the pods one by one with a version that uses the new name. What happens during the rollout?',
    options: [
      {
        text: 'The old pods fail until they are replaced, because they still use email.',
        correct: true,
        why: 'During a rollout both versions run at the same time, so the database has to work with both. Do it in steps: add the new column, write to both, copy the old data, read from the new one, and remove the old one in a later release.',
      },
      {
        text: 'Nothing special, because renaming a column is instant and keeps the data.',
        why: 'The rename itself is fast and safe for the data. What breaks is the code that is still running: every query of the old pods asks for a column that is gone.',
      },
      {
        text: 'The new pods fail until the last old one is gone, as the names conflict.',
        why: 'The new pods find the column they expect. The problem is on the other side, and it would come back if you had to return to the old version.',
      },
      {
        text: 'Nothing special, because the database accepts both names for some time.',
        why: 'Databases do not keep the old name after a rename. You could offer both with a view, but you would have to create it yourself.',
      },
    ],
  },
  {
    id: 'quiz-two-owners-replicas',
    questionId: 'del-argocd-hpa',
    prompt:
      'In Git, a Deployment says replicas: 3. An HPA can scale it up to 30. Argo CD, with selfHeal on, corrects anything that is different from Git. At busy times the HPA adds pods, but the app keeps going back to 3. What is the best fix?',
    options: [
      {
        text: 'Remove replicas from the Deployment in Git, so that only the HPA sets it.',
        correct: true,
        why: 'Two controllers are writing the same field, and each one undoes the work of the other. Every field needs a single owner. Make this change at a quiet time, because removing the field can briefly scale the app down to 1 pod.',
      },
      {
        text: 'Set replicas to 30 in Git, so that there are enough pods at busy times.',
        why: 'Argo CD would then keep pushing the app up to 30, and the HPA would keep bringing it down. The two would still be fighting, and you would pay for more pods.',
      },
      {
        text: 'Make the HPA react faster, so that it can add the pods back sooner.',
        why: 'The app would still fall to 3 pods, only for less time. The drop comes from Argo CD, and the speed of the HPA does not change that.',
      },
      {
        text: 'Delete the HPA, and change the number in Git before each busy time.',
        why: 'It ends the conflict, but you lose the automatic scaling. Someone would have to guess every peak in advance.',
      },
    ],
  },
];
