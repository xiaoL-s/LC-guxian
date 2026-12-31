package com.guxian.mini.config;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.util.Base64;
import java.util.Date;
import java.util.HashMap;
import java.util.Map;

/**
 * 与PC端共用同一套JWT密钥，签发的token可直接调PC端接口
 */
@Component
public class JwtTokenService {

    @Value("${guxian.jwt.secret}")
    private String secret;

    @Value("${guxian.jwt.expire-hours}")
    private long expireHours;

    private SecretKeySpec key() {
        byte[] keyBytes = Base64.getDecoder().decode(secret);
        return new SecretKeySpec(keyBytes, SignatureAlgorithm.HS256.getJcaName());
    }

    public String generate(Long userId, String username, String realName, String postType, java.util.List<String> roleCodes) {
        Map<String, Object> claims = new HashMap<>();
        claims.put("userId", userId);
        claims.put("username", username);
        claims.put("realName", realName);
        claims.put("postType", postType == null ? "worker" : postType);
        // 与 PC 端 JwtUtil 保持一致的 roles 声明，业务服务按角色做接口鉴权（如工人报工需要 worker 角色）
        claims.put("roles", roleCodes == null ? "" : String.join(",", roleCodes));
        long now = System.currentTimeMillis();
        return Jwts.builder()
                .setClaims(claims)
                .setIssuedAt(new Date(now))
                .setExpiration(new Date(now + expireHours * 3600_000L))
                .signWith(key())
                .compact();
    }

    public Claims parse(String token) {
        return Jwts.parserBuilder().setSigningKey(key()).build().parseClaimsJws(token).getBody();
    }
}
