// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/utils/Base64.sol";
import "@openzeppelin/contracts/utils/Strings.sol";

/// @title Arc Odyssey
/// @notice Free, fixed-supply (500) ERC-721 mint on Arc testnet. One tx per
/// mint, no payment — just gas. Metadata is generated fully on-chain (no
/// external hosting) as a placeholder until real artwork is ready.
contract ArcOdyssey is ERC721 {
    using Strings for uint256;

    uint256 public constant MAX_SUPPLY = 500;
    uint256 public totalMinted;

    constructor() ERC721("Arc Odyssey", "ODYSSEY") {}

    function mint() external returns (uint256 tokenId) {
        require(totalMinted < MAX_SUPPLY, "Arc Odyssey: sold out");
        totalMinted += 1;
        tokenId = totalMinted;
        _safeMint(msg.sender, tokenId);
    }

    function tokenURI(uint256 tokenId) public view override returns (string memory) {
        _requireOwned(tokenId);

        string memory svg = string(
            abi.encodePacked(
                '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400">',
                '<rect width="400" height="400" fill="#0c0e13"/>',
                '<text x="200" y="185" font-size="26" fill="#34d399" text-anchor="middle" font-family="monospace">Arc Odyssey</text>',
                '<text x="200" y="220" font-size="18" fill="#ffffff" text-anchor="middle" font-family="monospace">#',
                tokenId.toString(),
                " / ",
                MAX_SUPPLY.toString(),
                "</text></svg>"
            )
        );

        string memory json = string(
            abi.encodePacked(
                '{"name":"Arc Odyssey #',
                tokenId.toString(),
                '","description":"Arc Odyssey \\u2014 a 500-piece testnet collection on Arc.",',
                '"image":"data:image/svg+xml;base64,',
                Base64.encode(bytes(svg)),
                '"}'
            )
        );

        return string(abi.encodePacked("data:application/json;base64,", Base64.encode(bytes(json))));
    }
}
