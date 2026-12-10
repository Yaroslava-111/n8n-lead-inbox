# Requests only: this script does not install or change workflows.
# UTF-8 BOM is retained for Windows PowerShell 5.1 and Cyrillic demo names.
[CmdletBinding()]
param(
    [ValidateSet('landing', 'quiz')]
    [string]$Source = 'landing',

    [ValidateSet('production', 'test')]
    [string]$Mode = 'production',

    [string]$BaseUrl = 'http://localhost:5678',
    [string]$Name,
    [string]$Phone,
    [string]$Email,
    [switch]$Preview
)

$baseUri = $null
if (-not [System.Uri]::TryCreate($BaseUrl, [System.UriKind]::Absolute, [ref]$baseUri)) {
    throw 'BaseUrl must be an absolute HTTP or HTTPS URL.'
}
if ($baseUri.Scheme -notin @('http', 'https')) {
    throw 'BaseUrl must use HTTP or HTTPS.'
}
if ($baseUri.Query -or $baseUri.Fragment -or $baseUri.UserInfo) {
    throw 'BaseUrl must not include a query, fragment, or credentials.'
}

$defaults = if ($Source -eq 'landing') {
    @{ name = 'Анна Лебедева'; phone = '+79990000101'; email = 'anna@example.com' }
} else {
    @{ name = 'Михаил Орлов'; phone = '+79990000102'; email = 'mikhail@example.com' }
}

if ([string]::IsNullOrWhiteSpace($Name)) { $Name = $defaults.name }
if ([string]::IsNullOrWhiteSpace($Phone)) { $Phone = $defaults.phone }
if ([string]::IsNullOrWhiteSpace($Email)) { $Email = $defaults.email }

$payload = if ($Source -eq 'landing') {
    @{ name = $Name; phone = $Phone; email = $Email }
} else {
    @{ q1_name = $Name; q1_phone = $Phone; q3_email = $Email }
}

$prefix = if ($Mode -eq 'test') { 'webhook-test' } else { 'webhook' }
$requestUrl = '{0}/{1}/{2}-form' -f $BaseUrl.TrimEnd('/'), $prefix, $Source

if ($Preview) {
    @{ method = 'POST'; url = $requestUrl; body = $payload } |
        ConvertTo-Json -Depth 4
    return
}

$requestBody = $payload | ConvertTo-Json
$requestBytes = [System.Text.Encoding]::UTF8.GetBytes($requestBody)

Write-Host ('POST {0}' -f $requestUrl)
Invoke-RestMethod `
    -Uri $requestUrl `
    -Method Post `
    -ContentType 'application/json; charset=utf-8' `
    -Body $requestBytes `
    -TimeoutSec 20 `
    -MaximumRedirection 0 `
    -ErrorAction Stop
