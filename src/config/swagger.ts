export const swaggerSpec = {
    openapi: '3.0.3',
    info: {
        title: 'Travel Routes API',
        version: '1.0.0',
        description: 'API for managing tourist travel routes.'
    },
    servers: [
        {
            url: 'http://localhost:3000',
            description: 'Local development server'
        }
    ],
    tags: [
        {
            name: 'Routes',
            description: 'Travel route operations'
        }
    ],
    paths: {
        '/api/routes': {
            get: {
                tags: ['Routes'],
                summary: 'Get travel routes',
                parameters: [
                    {
                        name: 'search',
                        in: 'query',
                        schema: { type: 'string' },
                        description: 'Search by route name'
                    },
                    {
                        name: 'maxPrice',
                        in: 'query',
                        schema: { type: 'number', minimum: 0 },
                        description: 'Return routes with price less than or equal to this value'
                    },
                    {
                        name: 'sort',
                        in: 'query',
                        schema: {
                            type: 'string',
                            example: 'price:asc'
                        },
                        description: 'Sort format: field:asc or field:desc'
                    },
                    {
                        name: 'page',
                        in: 'query',
                        schema: {
                            type: 'integer',
                            minimum: 1,
                            default: 1
                        }
                    },
                    {
                        name: 'limit',
                        in: 'query',
                        schema: {
                            type: 'integer',
                            minimum: 1,
                            default: 10
                        }
                    }
                ],
                responses: {
                    '200': {
                        description: 'Paginated route list',
                        content: {
                            'application/json': {
                                schema: {
                                    $ref: '#/components/schemas/PaginatedRoutes'
                                }
                            }
                        }
                    },
                    '500': {
                        $ref: '#/components/responses/InternalServerError'
                    }
                }
            },
            post: {
                tags: ['Routes'],
                summary: 'Create a travel route',
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: {
                                $ref: '#/components/schemas/CreateTravelRoute'
                            },
                            examples: {
                                sample: {
                                    value: {
                                        routeName: 'Carpathian Weekend',
                                        description: 'Short mountain trip with two overnight stays.',
                                        price: 2500,
                                        durationDays: 3
                                    }
                                }
                            }
                        }
                    }
                },
                responses: {
                    '201': {
                        description: 'Route created',
                        content: {
                            'application/json': {
                                schema: {
                                    $ref: '#/components/schemas/TravelRoute'
                                }
                            }
                        }
                    },
                    '400': {
                        $ref: '#/components/responses/BadRequest'
                    },
                    '500': {
                        $ref: '#/components/responses/InternalServerError'
                    }
                }
            }
        },
        '/api/routes/weekend': {
            get: {
                tags: ['Routes'],
                summary: 'Get weekend routes',
                description: 'Returns routes where durationDays is less than or equal to 3.',
                responses: {
                    '200': {
                        description: 'Weekend route list',
                        content: {
                            'application/json': {
                                schema: {
                                    type: 'array',
                                    items: {
                                        $ref: '#/components/schemas/TravelRoute'
                                    }
                                }
                            }
                        }
                    },
                    '500': {
                        $ref: '#/components/responses/InternalServerError'
                    }
                }
            }
        },
        '/api/routes/{id}': {
            get: {
                tags: ['Routes'],
                summary: 'Get a travel route by ID',
                parameters: [
                    {
                        $ref: '#/components/parameters/RouteId'
                    }
                ],
                responses: {
                    '200': {
                        description: 'Route found',
                        content: {
                            'application/json': {
                                schema: {
                                    $ref: '#/components/schemas/TravelRoute'
                                }
                            }
                        }
                    },
                    '400': {
                        $ref: '#/components/responses/BadRequest'
                    },
                    '404': {
                        $ref: '#/components/responses/NotFound'
                    },
                    '500': {
                        $ref: '#/components/responses/InternalServerError'
                    }
                }
            },
            patch: {
                tags: ['Routes'],
                summary: 'Update a travel route',
                parameters: [
                    {
                        $ref: '#/components/parameters/RouteId'
                    }
                ],
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: {
                                $ref: '#/components/schemas/UpdateTravelRoute'
                            },
                            examples: {
                                sample: {
                                    value: {
                                        price: 2200,
                                        durationDays: 2
                                    }
                                }
                            }
                        }
                    }
                },
                responses: {
                    '200': {
                        description: 'Route updated',
                        content: {
                            'application/json': {
                                schema: {
                                    $ref: '#/components/schemas/TravelRoute'
                                }
                            }
                        }
                    },
                    '400': {
                        $ref: '#/components/responses/BadRequest'
                    },
                    '404': {
                        $ref: '#/components/responses/NotFound'
                    },
                    '500': {
                        $ref: '#/components/responses/InternalServerError'
                    }
                }
            },
            delete: {
                tags: ['Routes'],
                summary: 'Delete a travel route',
                parameters: [
                    {
                        $ref: '#/components/parameters/RouteId'
                    }
                ],
                responses: {
                    '204': {
                        description: 'Route deleted'
                    },
                    '400': {
                        $ref: '#/components/responses/BadRequest'
                    },
                    '404': {
                        $ref: '#/components/responses/NotFound'
                    },
                    '500': {
                        $ref: '#/components/responses/InternalServerError'
                    }
                }
            }
        }
    },
    components: {
        parameters: {
            RouteId: {
                name: 'id',
                in: 'path',
                required: true,
                schema: {
                    type: 'string',
                    example: '665f0b5e8f1f2c0012a34567'
                }
            }
        },
        schemas: {
            CreateTravelRoute: {
                type: 'object',
                required: ['routeName', 'price', 'durationDays'],
                properties: {
                    routeName: {
                        type: 'string',
                        minLength: 1,
                        maxLength: 100,
                        example: 'Carpathian Weekend'
                    },
                    description: {
                        type: 'string',
                        maxLength: 500,
                        example: 'Short mountain trip with two overnight stays.'
                    },
                    price: {
                        type: 'number',
                        exclusiveMinimum: true,
                        minimum: 0,
                        example: 2500
                    },
                    durationDays: {
                        type: 'integer',
                        minimum: 1,
                        example: 3
                    }
                }
            },
            UpdateTravelRoute: {
                type: 'object',
                minProperties: 1,
                properties: {
                    routeName: {
                        type: 'string',
                        minLength: 1,
                        maxLength: 100
                    },
                    description: {
                        type: 'string',
                        maxLength: 500
                    },
                    price: {
                        type: 'number',
                        exclusiveMinimum: true,
                        minimum: 0
                    },
                    durationDays: {
                        type: 'integer',
                        minimum: 1
                    }
                }
            },
            TravelRoute: {
                allOf: [
                    {
                        $ref: '#/components/schemas/CreateTravelRoute'
                    },
                    {
                        type: 'object',
                        properties: {
                            _id: {
                                type: 'string',
                                example: '665f0b5e8f1f2c0012a34567'
                            },
                            id: {
                                type: 'string',
                                example: '665f0b5e8f1f2c0012a34567'
                            },
                            pricePerDay: {
                                type: 'string',
                                example: '833.33'
                            },
                            createdAt: {
                                type: 'string',
                                format: 'date-time'
                            },
                            updatedAt: {
                                type: 'string',
                                format: 'date-time'
                            }
                        }
                    }
                ]
            },
            PaginatedRoutes: {
                type: 'object',
                properties: {
                    data: {
                        type: 'array',
                        items: {
                            $ref: '#/components/schemas/TravelRoute'
                        }
                    },
                    pagination: {
                        type: 'object',
                        properties: {
                            page: {
                                type: 'integer',
                                example: 1
                            },
                            limit: {
                                type: 'integer',
                                example: 10
                            },
                            totalItems: {
                                type: 'integer',
                                example: 24
                            },
                            totalPages: {
                                type: 'integer',
                                example: 3
                            }
                        }
                    }
                }
            },
            ErrorResponse: {
                type: 'object',
                properties: {
                    status: {
                        type: 'string',
                        example: 'error'
                    },
                    message: {
                        type: 'string',
                        example: 'Request failed'
                    },
                    errors: {
                        type: 'array',
                        items: {
                            type: 'object'
                        }
                    },
                    details: {
                        type: 'string'
                    }
                }
            }
        },
        responses: {
            BadRequest: {
                description: 'Invalid request',
                content: {
                    'application/json': {
                        schema: {
                            $ref: '#/components/schemas/ErrorResponse'
                        }
                    }
                }
            },
            NotFound: {
                description: 'Route not found',
                content: {
                    'application/json': {
                        schema: {
                            type: 'object',
                            properties: {
                                message: {
                                    type: 'string',
                                    example: 'Travel route not found'
                                }
                            }
                        }
                    }
                }
            },
            InternalServerError: {
                description: 'Internal server error',
                content: {
                    'application/json': {
                        schema: {
                            $ref: '#/components/schemas/ErrorResponse'
                        }
                    }
                }
            }
        }
    }
} as const;
