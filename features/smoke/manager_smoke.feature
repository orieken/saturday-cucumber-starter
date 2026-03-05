Feature: Manager Smoke Test

  Scenario: SiteManager works
    Given I register a test site
    When I retrieve the site by name
    Then the site should be accessible
    And I can use site methods

  Scenario: TabManager works  
    Given I have the main tab
    When I open a new tab
    Then I should have 2 tabs
    And I can switch between tabs
