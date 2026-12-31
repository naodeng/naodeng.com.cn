---
seoTitle: "Postman Data-Driven Testing With JSON and Collection Runner"
title: "Data-Driven Testing in Postman"
description: "Run a request twice with a JSON data file. Read each row with pm.iterationData.get, assert the returned ID and reuse the collection in Newman."
testType: api-testing
framework: postman
language: JavaScript
stage: advanced
difficulty: intermediate
duration: 50
order: 3
githubDemo: https://github.com/Automation-Test-Starter/Postman-API-Test-Starter
officialDocs: https://learning.postman.com/
date: 2023-11-24T11:37:00.000Z
updated: 2026-12-30T07:27:00.000Z
---

## Check one request against two rows

Use a test service where `/posts/1` and `/posts/2` return numeric IDs 1 and 2. Store the service URL in the environment as `baseUrl`. Save `GET {{baseUrl}}/posts/{{postId}}` in a collection.

Save the first block as `posts.json`. Paste the second into the request’s Post-response script.

```json
[{"postId": 1}, {"postId": 2}]
```

```javascript
pm.test("Post ID matches this iteration", () => {
  pm.response.to.have.status(200);
  pm.expect(pm.response.json().id).to.eql(pm.iterationData.get("postId"));
});
```

Select the environment and file in Collection Runner, preview the two rows and run two iterations. If the second request returns the first post again, the assertion fails even with two 200 responses. When switching to CSV, check whether the IDs are strings or numbers.

[Postman and Newman demo project](https://github.com/Automation-Test-Starter/Postman-Newman-demo)

### How environments and data files work together

#### Using Environment Variables

The general steps are to store test data in environment variables and then read the data from these variables in the testing scripts.

##### 1. Create Environment Variables

In Postman, you can create environment variables in the "Manage Environments" window. Each environment can have a set of variables. For example, in the `DemoEnv` environment, variables such as `baseURL`, `getAPI`, `getAPIResponseStatus`, and others can be added to store various test data.

##### 2. Use Environment Variables

In the "Pre-request Script" or "Tests" sections, you can use environment variables to store and retrieve data. In the request body, you can use `pm.environment.get` to fetch the value of an environment variable.

**Edit the `get-demo` API:**

- Modify the URL to `&#123;&#123;baseURL&#125;&#125;/&#123;&#123;getAPI&#125;&#125;`.
- Edit the Tests script to validate the response data.

```javascript
// Fetch data from environment variables
const getAPIResponseStatus = parseInt(pm.environment.get("getAPIResponseStatus"));
const getAPIResponseData = JSON.parse(pm.environment.get('getAPIResponseData'));

pm.test("res.status should be 200", function () {
    pm.response.to.have.status(getAPIResponseStatus);
});

pm.test("res.body should be correct", function() {
  var data = pm.response.json();
  pm.expect(data.id).to.equal(getAPIResponseData.id);
  pm.expect(data.userId).to.equal(getAPIResponseData.userId);
  pm.expect(data.title).to.equal(getAPIResponseData.title);
  pm.expect(data.body).to.equal(getAPIResponseData.body);
});
```

**Edit the `post-demo` API:**

- Modify the URL to `&#123;&#123;baseURL&#125;&#125;/&#123;&#123;postAPI&#125;&#125;`.
- Edit the Tests script to validate the response data.

```javascript
// Fetch data from environment variables
const postAPIResponseStatus = parseInt(pm.environment.get("postAPIResponseStatus"));
const postAPIResponseData = JSON.parse(pm.environment.get('postAPIResponseData'));

pm.test("res.status should be 201", function () {
  pm.response.to.have.status(postAPIResponseStatus);
});
pm.test("res.body should be correct", function() {
  var data = pm.response.json();
  pm.expect(data.id).to.equal(postAPIResponseData.id);
  pm.expect(data.userId).to.equal(postAPIResponseData.userId);
  pm.expect(data.title).to.equal(postAPIResponseData.title);
  pm.expect(data.body).to.equal(postAPIResponseData.body);
});
```

- Click Save and then click Send to be shown that the test passes.
![Postman post-demo request using the host environment variable](https://cdn.jsdelivr.net/gh/naodeng/blogimg@master/uPic/20231124181Zpwgn.png)

##### 3. Debugging Environment Variable Data-Driven Scripts

Select the corresponding environment variable and the updated test case, run the entire demo collection, and confirm that the tests pass.

![2023112419E4tzBS](https://cdn.jsdelivr.net/gh/naodeng/blogimg@master/uPic/2023112419E4tzBS.png)

##### 4.Automated Execution of Environment Variable Data-Driven Scripts

- Export the updated test cases to the test case folder of the automation test project.
- Adjust the `package.json` file:

In the `package.json` file, update the test script to run the environment variable data-driven test cases:

```JSON
 "environment-driven-test": "newman run Testcase/Environment-Driven.postman_collection.json -e Env/Environment-Driven-DemoEnv.postman_environment.json -r cli,allure --reporter-allure-export ./allure-results",
```

- Run the test:

```shell
npm run environment-driven-test
```

![2023112419OCkmnl](https://cdn.jsdelivr.net/gh/naodeng/blogimg@master/uPic/2023112419OCkmnl.png)

#### Using Data Files

The general steps are to store test data in data files and then read the data from these files in the testing scripts. Postman supports various data file formats such as JSON, CSV, and TXT. The following example uses JSON format.

##### 1. Create Data Files

- Create a `Data` folder under the Postman API automation testing project.

```shell
mkdir Data
```

- Create a JSON format data file named `testdata.json` under the `Data` folder.

```shell
cd Data
touch testdata.json
```

- Update the test data file `testdata.json`.

```json
[
  {
    "getAPI": "posts/1",
    "postAPI": "posts",
    "getAPIResponseStatus": 200,
    "getAPIResponseData": {
      "userId": 1,
      "id": 1,
      "title": "sunt aut facere repellat provident occaecati excepturi optio reprehenderit",
      "body": "quia et suscipit\nsuscipit recusandae consequuntur expedita et cum\nreprehenderit molestiae ut ut quas totam\nnostrum rerum est autem sunt rem eveniet architecto"
    },
    "postAPIResponseStatus": 201,
    "postAPIResponseData": {
      "title": "foo",
      "body": "bar",
      "userId": 1,
      "id": 101
    }
  }
]
```

##### 2. Update Test Cases

**Update the `get-demo` API:**

- Edit the Pre-request Script to fetch the request URL from the test data file.

```javascript
const getAPI = pm.iterationData.get('getAPI');
```

- Modify the URL to `&#123;&#123;baseURL&#125;&#125;/&#123;&#123;getAPI&#125;&#125;`.

- Edit the Tests script to fetch test data from the test data file.

```javascript
const getAPIResponseStatus = pm.iterationData.get('getAPIResponseStatus');
const getAPIResponseData = pm.iterationData.get('getAPIResponseData');

pm.test("res.status should be 200", function () {
  pm.response.to.have.status(getAPIResponseStatus);
});
pm.test("res.body should be correct", function() {
  var data = pm.response.json();
  pm.expect(data.id).to.equal(getAPIResponseData.id);
  pm.expect(data.userId).to.equal(getAPIResponseData.userId);
  pm.expect(data.title).to.equal(getAPIResponseData.title);
  pm.expect(data.body).to.equal(getAPIResponseData.body);
});
```

**Update the `post-demo` API:**

- Edit the Pre-request Script to fetch the request URL from the test data file.

```javascript
const postAPI = pm.iterationData.get('postAPI');
```

- Modify the URL to `&#123;&#123;baseURL&#125;&#125;/&#123;&#123;postAPI&#125;&#125;`.

- Edit the Tests script to fetch test data from the test data file.

```javascript
const postAPIResponseStatus = pm.iterationData.get('postAPIResponseStatus');
const postAPIResponseData = pm.iterationData.get('postAPIResponseData');

pm.test("res.status should be 201",

 function () {
  pm.response.to.have.status(postAPIResponseStatus);
});
pm.test("res.body should be correct", function() {
  var data = pm.response.json();
  pm.expect(data.id).to.equal(postAPIResponseData.id);
  pm.expect(data.userId).to.equal(postAPIResponseData.userId);
  pm.expect(data.title).to.equal(postAPIResponseData.title);
  pm.expect(data.body).to.equal(postAPIResponseData.body);
});
```

##### 3. Debugging

- In the Postman application, select the `get-demo` and `post-demo` requests in the demo collection, click the three dots in the upper right corner, choose "Run Collection."
- In the runner preparation page, click the "Select File" button on the right side of Data, choose the previous test data file `testdata.json`.

![2023112419KIqIfa](https://cdn.jsdelivr.net/gh/naodeng/blogimg@master/uPic/2023112419KIqIfa.png)

- Click "Run demo," confirm a successful run, and then export the test case file.

![2023112419c9Hv5e](https://cdn.jsdelivr.net/gh/naodeng/blogimg@master/uPic/2023112419c9Hv5e.png)

##### 4. Automated Execution of Data-Driven Scripts

- Export the updated test cases to the test case folder of the automation test project.
- Adjust the `package.json` file:

In the `package.json` file, update the test script to run the data-driven test cases:

```JSON
"data-driven-test": "newman run Testcase/Data-Driven.postman_collection.json -e Env/DemoEnv.postman_environment.json -d Data/testdata.json -r cli,allure --reporter-allure-export ./allure-results"
```

- Run the test:

```shell
npm run data-driven-test
```

![2023112419k7I9ZE](https://cdn.jsdelivr.net/gh/naodeng/blogimg@master/uPic/2023112419k7I9ZE.png)

## Reference Documents

- [Postman Official Documentation: https://learning.postman.com/docs/getting-started/introduction/](https://learning.postman.com/docs/getting-started/introduction/)
- [Newman Official Documentation: https://learning.postman.com/docs/running-collections/using-newman-cli/command-line-integration-with-newman/](https://learning.postman.com/docs/running-collections/using-newman-cli/command-line-integration-with-newman/)
